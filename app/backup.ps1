# The backup job of V2: it looks fresh at the chosen folders, copies them, and then takes the next one in the line. helper.ps1 loads this file.
# Nothing here waits, so the page keeps working. Step-Job is called a few times a second and does the next small thing.
# Keep this file plain ASCII: PowerShell 5.1 misreads other characters without a BOM.

$job = $null; $queue = New-Object Collections.ArrayList; $result = $null; $savedNow = @{}; $speedJob = $null; $measured = @{}

function Get-PcbBase($cfg) {
    # As in the kit, but when the kit itself is on the Windows drive, a stick that is connected goes first.
    if ($cfg.dest) { return "$($cfg.dest)" }
    if ((Test-PcbReset $Top) -and -not $TestPlaces) { $d = @([IO.DriveInfo]::GetDrives() | Where-Object { $_.DriveType -eq 'Removable' -and $_.IsReady })[0]; if ($d) { return (Join-Path $d.RootDirectory.FullName $PcbFolder) } }
    Join-Path $Top $PcbFolder
}

# ---------------------------------------------------------------- how fast the drive is
function Start-Speed {
    # Once for each drive while the kit is open: it writes a few small test files and removes them again.
    if ($script:speedJob -or $st.free -lt 100MB -or $measured[$st.base]) { return }
    $was = [IO.Directory]::Exists($st.base); $go = [Delegate]::CreateDelegate([Func[string, double[]]], [KitPc].GetMethod('Measure'))
    $script:speedJob = @{ go = $go; wait = $go.BeginInvoke($st.base, $null, $null); base = $st.base; was = $was }
}
function Step-Speed {
    $s = $script:speedJob; if (-not $s -or -not $s.wait.IsCompleted) { return }
    $script:speedJob = $null; $measured[$s.base] = $true
    try { $v = $s.go.EndInvoke($s.wait); $st.cfg.speed[[KitPc]::Volume($s.base)] = $v; if ($s.base -eq $st.base) { $st.speed = $v }; Write-Json $PcbFile $st.cfg } catch { }
    if (-not $s.was) { try { [IO.Directory]::Delete($s.base) } catch { } }      # only when it is empty
}

# ---------------------------------------------------------------- the job
function Add-Job($ids) {
    # Rows that are being saved, or wait in line, are not added twice.
    $busy = @(if ($job) { $job.ids }) + @($queue | ForEach-Object { $_.ids }); $new = @($ids | Where-Object { $_ -notin $busy }); if (-not $new.Count) { return }
    [void]$queue.Add(@{ ids = $new; names = @($st.all | Where-Object { $_.id -in $new } | ForEach-Object { $_.name }) }); $script:result = $null
}
function Stop-JobWith($why) {
    if ($job.run) { $job.run.Stop = $true }; foreach ($p in $job.parts) { if ($p.scan) { $p.scan.Cancel = $true } }
    $script:result = @{ state = 'error'; say = $why; bad = @(); dir = "$($job.dir)" }; $script:job = $null; $queue.Clear(); Update-Later
}
function Update-Later { $script:later = $true }      # look at everything again when the line is empty
function Step-Job {
    Step-Speed
    if (-not $job) {
        if ($script:speedJob) { return }
        if (-not $queue.Count) { if ($script:later) { $script:later = $false; Read-PcbState $st -Fresh; $script:savedNow = @{} } elseif ($script:PcbNotes.Done -and -not $st.noted) { Read-PcbState $st }; return }
        $q = $queue[0]; $queue.RemoveAt(0); Start-Job2 $q; return
    }
    switch ($job.phase) {
        'looking' { if (-not @($job.parts | Where-Object { -not ($_.scan.Done -and ($_.scan.Planned -or $_.scan.Error)) }).Count) { Set-JobPlan } }
        'apps' { try { $job.apps = Save-PcbApps $job.dir { [void](Invoke-Asks 0); if ($job.stop -or (Test-Alone)) { throw 'it was stopped' } } } catch { $job.apps = @{ list = 0; winget = 0; note = "The list could not be made: $($_.Exception.Message)" } }; if ($job.stop) { Complete-Job } else { Start-Copy } }
        'copying' { if ($job.run.Finished) { Complete-Job } }
    }
}
function Start-Job2($q) {
    # The job has its own look at the folders. So ticking other rows on the page while it copies cannot change what is saved.
    $old = @(Find-PcbBackups $st.cfg $st.extra | Where-Object { (Split-Path $_.dir) -eq $st.base -and (Test-PcbMine $_) })[0]
    $dir = $old.dir; if (-not $dir) { $name = "$(Get-TaskName $env:COMPUTERNAME) $([DateTime]::Now.ToString('yyyy-MM-dd HHmm'))"; $dir = Join-Path $st.base $name; $k = 2; while (Test-Path -LiteralPath $dir) { $dir = Join-Path $st.base "$name ($k)"; $k++ } }
    $all = @(Get-PcbList $st.cfg); $parts = @($all | Where-Object { $_.id -in $q.ids }); if (-not $parts.Count) { return }
    $avoid = @($st.base, (Join-Path $Top $PcbFolder)); foreach ($p in $st.all) { if (-not $p.scan.Done) { $p.scan.Cancel = $true; $script:later = $true } }
    foreach ($p in $all) { if ($p.id -in $q.ids) { Start-PcbScan $p $avoid $old.dir $st.fat } else { $p.scan = @($st.all | Where-Object { $_.id -eq $p.id })[0].scan } }
    $script:job = @{ phase = 'looking'; ids = @($parts | ForEach-Object { $_.id }); all = $all; parts = $parts; old = $old; dir = $dir; clock = [Diagnostics.Stopwatch]::StartNew() }
}
function Set-JobPlan {
    $parts = @(Get-PcbOrder $job.all $job.parts); $scans = [KitPcPart[]]@($parts | ForEach-Object { $_.scan }); $job.parts = $parts
    [KitPc]::Plan($scans, $job.dir, $st.fat); [KitPc]::Cover($scans, [bool[]]@($parts | ForEach-Object { $true }))
    $need = [long]0; foreach ($s in $scans) { $need += $s.NeedBytes }; $free = [KitPc]::Free($st.base)
    if ($free -lt 0) { throw 'The drive for the backup is not connected.' }
    if ($need + $PcbSpare -gt $free) { throw "It does not fit: $(Format-Size ($need + $PcbSpare - $free)) too much. Nothing of this part was copied. Switch something off and start again." }
    [void][IO.Directory]::CreateDirectory($job.dir)
    # What earlier rounds saved stays in the list, because its files are still in the backup.
    $now = @($parts | ForEach-Object { @{ id = $_.id; name = $_.name; roots = @($_.roots | ForEach-Object { @{ id = $_.id; token = $_.token; rel = $_.rel } }) } })
    $have = @($now | ForEach-Object { $_.roots } | ForEach-Object { $_.id }); $keep = @(); $i = $job.old.info
    if ($i) { foreach ($p in $i.parts) {
        $more = @($p.roots | Where-Object { $_.id -and $_.id -notin $have }); $same = @($now | Where-Object { $_.id -eq $p.id })[0]
        if ($same) { $same.roots = @($same.roots) + $more } elseif ($more.Count -or $p.id -eq 'apps') { $keep += @{ id = "$($p.id)"; name = "$($p.name)"; roots = $more } }
    } }
    $was = @(if ($i.chosen) { $i.chosen } elseif ($i) { $i.parts | ForEach-Object { $_.id } }); $open = @(if ($i.open) { $i.open } elseif ($i -and $i.state -ne 'done') { $was })
    $trouble = @{}; if ($i.trouble) { foreach ($t in $i.trouble.PSObject.Properties) { if ($t.Name -notin $job.ids) { $trouble[$t.Name] = [int]$t.Value } } }
    $job.kept = @($keep | ForEach-Object { $_.id })
    $job.info = @{ kind = 'pc-backup'; version = 1; pc = $env:COMPUTERNAME; user = $env:USERNAME; made = $(if ($i) { "$($i.made)" } else { [DateTime]::Now.ToString('s') }); state = 'running'
        chosen = @(@($was) + $job.ids | Where-Object { $_ } | Select-Object -Unique); open = @(@($open) + $job.ids | Where-Object { $_ } | Select-Object -Unique); trouble = $trouble; parts = @($now) + $keep }
    Write-PcbInfo $job.dir $job.info
    if ('apps' -in $job.ids) { $job.phase = 'apps' } else { Start-Copy }
}
function Start-Copy {
    $job.scans = [KitPcPart[]]@($job.parts | Where-Object { $_.roots.Count } | ForEach-Object { $_.scan }); $job.marks = @(); $from = [long]0
    foreach ($p in $job.scans) { $b = [long]0; $f = [long]0; foreach ($r in $p.Roots) { if (-not $r.Off) { $b += $r.Bytes; $f += $r.Count } }; $job.marks += @{ from = $from; bytes = $b; files = $f }; $from += $b }
    $job.run = [KitPc]::Backup($job.scans, $job.dir, $st.fat, 20MB); $job.clock.Restart(); $job.phase = 'copying'
}
function Get-Inside($info, $dir, $all) {
    # What is in the backup now, counted from its own list on the drive, and what is not in it with the reason.
    $per = @{}; foreach ($i in [KitPc]::Load((Join-Path $dir 'files.tsv')).Values) { if (-not $i.Folder) { if (-not $per[$i.Root]) { $per[$i.Root] = @([long]0, [long]0) }; $per[$i.Root][0]++; $per[$i.Root][1] += $i.Size } }
    $saved = @(); $missing = @(); $files = [long]0; $size = [long]0; $gaps = @{ gaps = @{} }
    foreach ($p in $info.parts) {
        $n = [long]0; $b = [long]0; foreach ($r in $p.roots) { if ($per["$($r.id)"]) { $n += $per["$($r.id)"][0]; $b += $per["$($r.id)"][1] } }; $files += $n; $size += $b
        $q = @($all | Where-Object { $_.id -eq $p.id })[0]; $g = if ($q.scan) { Get-PcbGap $q $gaps }; $in = "$(if ($p.id -in $job.ids) { $q.scan.Inside })"
        if ($p.id -eq 'apps') { if ($job.apps -and -not $job.apps.list) { $missing += @{ name = "$($p.name)"; why = "$($job.apps.note)" } } else { $saved += @{ name = "$($p.name)"; files = 0; size = 0; text = 'a list of names' } }; continue }
        if ($n) { $saved += @{ name = "$($p.name)"; files = $n; size = $b; text = '' } } elseif ($in) { $saved += @{ name = "$($p.name)"; files = 0; size = 0; text = "saved with $in" } }
        if ($g -and $g.kind -ne 'empty') { $missing += @{ name = "$($p.name)"; why = "$($g.text)" } } elseif (-not $n -and -not $in) { $missing += @{ name = "$($p.name)"; why = 'There is nothing in it on this PC, so there was nothing to save.'; empty = $true } }
    }
    $have = @($info.parts | ForEach-Object { "$($_.id)" })
    @{ saved = @($saved | Sort-Object { -$_.size }); missing = @($missing); files = $files; size = $size
        left = @($all | Where-Object { $_.id -notin $have -and $_.scan.Count } | Sort-Object { -$_.scan.Bytes } | ForEach-Object { @{ name = $_.name; files = $_.scan.Count; size = $_.scan.Bytes } }) }
}
function Complete-Job {
    # The summary, what went wrong, and the next in the line.
    $run = $job.run; if (-not $run) { $run = New-Object KitPcRun; $run.State = 'stopped' }; $dir = $job.dir; $script:later = $true
    if ($run.State -eq 'gone' -or -not [IO.Directory]::Exists($dir)) { Stop-JobWith 'The drive went away, so this backup is not complete. Connect it and start again: it goes on from where it was.'; return }
    $bad = @(@($job.scans | ForEach-Object { $_.Notes } | ForEach-Object { $_ }) + @($run.Notes) | Where-Object { $_.Kind -eq 'fail' })
    $say = { param($part, $path, $why) New-Object KitPcNote -Property @{ Part = $part; Path = $path; Why = $why; Kind = 'fail' } }
    foreach ($s in $job.scans) { if ($s.Error) { $bad += & $say $s.Name $s.Name "could not be looked through: $($s.Error)" } }
    if ($job.apps -and -not $job.apps.list) { $bad += & $say 'List of your apps' 'List of your apps' $job.apps.note }
    if ($run.State -eq 'error') { $bad += & $say '' 'The backup' "stopped early: $($run.Error)" }
    $info = $job.info; $done = $run.State -eq 'done'; if ($done) { $info.open = @($info.open | Where-Object { $_ -notin $job.ids }) }
    foreach ($p in $job.parts) { $n = @($bad | Where-Object { $_.Part -eq $p.name }).Count; if ($n) { $info.trouble[$p.id] = $n } }
    $n = 0; foreach ($v in $info.trouble.Values) { $n += $v }; $info.bad = [Math]::Max($n, $bad.Count); $info.state = if ($done -and -not $info.open.Count) { 'done' } else { 'stopped' }
    $before = @($job.all | Where-Object { $_.id -in $job.kept }); $tell = @($bad)      # the summary is about the whole backup, also earlier rounds
    foreach ($id in $info.open) { if ($id -notin $job.ids) { $tell += & $say $id $id 'an earlier round of this was stopped before the end' } }
    foreach ($id in $info.trouble.Keys) { if ($id -notin $job.ids) { $tell += & $say $id $id "$($info.trouble[$id]) could not be saved in an earlier round" } }
    $file = Write-PcbSummary $dir $info (@($job.parts) + $before) $job.all $run $job.apps $tell; Write-PcbInfo $dir $info
    $inside = Get-Inside $info $dir $job.all; $lost = @($inside.missing | Where-Object { -not $_.empty })
    if ($lost.Count) {      # the summary may not say COMPLETE when a chosen row could not be saved, such as notes that are only online
        $text = [IO.File]::ReadAllText($file).Replace('COMPLETE. Everything you chose is saved, and every copy was read back and compared.', "FINISHED, BUT NOT EVERYTHING YOU CHOSE IS IN IT: $(($lost | ForEach-Object { $_.name }) -join '; '). The reasons are under SKIPPED or NOT SAVED. Every copy that was made was read back and compared.")
        [IO.File]::WriteAllText($file, $text, (New-Object Text.UTF8Encoding $true))
    }
    if ($done) { foreach ($id in $job.ids) { $savedNow[$id] = $true } }
    $all = $script:totals; if (-not $all) { $all = @{ copied = [long]0; bytes = [long]0; old = [long]0 } }      # of all rounds since you pressed Start
    $all.copied += $run.Copied; $all.bytes += $run.CopiedBytes; $all.old += $run.Old; $script:totals = $all
    $list = @($script:badBefore) + @($bad | Select-Object -First 300 | ForEach-Object { @{ path = $_.Path; why = $_.Why } }) | Where-Object { $_ }
    $script:result = @{ state = $run.State; copied = $all.copied; bytes = $all.bytes; old = $all.old; bad = @($list); badCount = @($list).Count; inside = $inside; dir = $dir; apps = "$(if ($job.apps) { "$($job.apps.list) apps in the list, $($job.apps.winget) can be installed again by Windows. $($job.apps.note)" })" }
    $script:badBefore = @($list); $script:job = $null
    if (-not $done) { $queue.Clear() }; if (-not $queue.Count) { $script:totals = $null; $script:badBefore = @() }
}
function Get-JobState {
    # How far it is, for the page.
    if (-not $job) { return $null }
    $o = @{ phase = $job.phase; names = @($job.parts | ForEach-Object { $_.name }); ids = $job.ids; stopping = [bool]$job.stop; rows = @{}; share = 0; now = ''; left = $null; rate = 0 }
    $run = $job.run; if (-not $run) { return $o }
    $o.bytes = $run.Bytes; $o.total = $run.Total; $o.files = $run.Files; $o.totalFiles = $run.TotalFiles; $o.now = $run.Now; $o.part = $run.PartNow; $o.notes = $run.Notes.Count; $o.copied = $run.CopiedBytes
    $o.share = if ($run.Total) { [Math]::Min(1.0, $run.Bytes / $run.Total) } elseif ($run.TotalFiles) { $run.Files / $run.TotalFiles } else { 0 }
    $k = 0; foreach ($r in @(Get-PcbRunRows $run $job.scans $job.marks)) { $o.rows[$job.scans[$k].Id] = @{ kind = $r.kind; share = $r.share; text = $r.text }; $k++ }
    $needB = [long]0; $needF = [long]0; foreach ($s in $job.scans) { $needB += $s.NeedBytes; $needF += $s.NeedFiles }; $o.need = [Math]::Max(0, $needB - $run.CopiedBytes); $t = $job.clock.Elapsed.TotalSeconds
    if ($t -gt 3) {      # what the drive really does, compared with what was expected of it. Files that are there already take no time.
        $did = $run.CopiedBytes / $st.speed[0] + $run.Copied * $st.speed[1]; $f = if ($did -gt 2) { [Math]::Max(0.1, $t / $did) } else { 1 }
        $o.left = [Math]::Max(1, ($o.need / $st.speed[0] + [Math]::Max(0, $needF - $run.Copied) * $st.speed[1]) * $f); $o.rate = $run.CopiedBytes / $t
    }
    $o
}
