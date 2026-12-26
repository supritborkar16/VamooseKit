# What the page can ask, and the answers. helper.ps1 loads this file.
# The page can only name things from the lists it got from here. It cannot make the helper open or run something else.
# Keep this file plain ASCII: PowerShell 5.1 misreads other characters without a BOM.

$DriveFile = Join-Path $Data 'drive.json'; $DropStick = Join-Path $V2 'For Google Drive'; $rowMark = ''; $rowsOut = @(); $sumOut = @{}
$pages = @{}; $left = @{}      # the pages that are open now, and those that were closed

# ---------------------------------------------------------------- Google Drive
function Get-DriveCfg { $j = @(Read-Json $DriveFile)[0]; @{ link = $(if ("$($j.link)" -match '^https://drive\.google\.com/') { "$($j.link)" } else { '' }); to = $(if ($j.to -eq 'app') { 'app' } else { 'stick' }) } }
function Get-DriveApp {
    # The folder of the Google Drive program on this PC, or nothing.
    $try = @("$((Get-PcbPlaces).Profile)\My Drive"); if (-not $TestPlaces) { $try += [IO.DriveInfo]::GetDrives() | Where-Object { $_.IsReady -and $_.VolumeLabel -like '*Google Drive*' } | ForEach-Object { "$($_.RootDirectory.FullName)My Drive" } }
    @($try | Where-Object { [IO.Directory]::Exists($_) })[0]
}
function Update-DropDir { $d = Get-DriveCfg; $app = Get-DriveApp; $web.DropDir = if ($d.to -eq 'app' -and $app) { Join-Path $app 'From USB kit' } else { $DropStick } }
function Get-Drop {
    $d = Get-DriveCfg; $app = Get-DriveApp; $n = 0; $b = [long]0
    $items = @(if ([IO.Directory]::Exists($DropStick)) { foreach ($f in Get-ChildItem -LiteralPath $DropStick -Force | Where-Object { $_.Name -notlike '~*.part' }) {
        $c1 = 1; $s = [long]0; if ($f.PSIsContainer) { $m = Get-ChildItem -LiteralPath $f.FullName -Recurse -File -Force -ErrorAction SilentlyContinue | Measure-Object Length -Sum; $c1 = $m.Count; $s = [long]$m.Sum } else { $s = $f.Length }
        $n += $c1; $b += $s; @{ name = $f.Name; folder = [bool]$f.PSIsContainer; files = $c1; size = $s; time = $f.LastWriteTime.ToString('s') } } })
    @{ items = @($items | Sort-Object { $_.time } -Descending); files = $n; size = $b; link = $d.link; app = "$app"; to = $(if ($app) { $d.to } else { 'stick' }); dir = $web.DropDir }
}

# ---------------------------------------------------------------- the rest of the kit
$KitApps = @(@{ id = 'menu'; name = 'The full kit menu'; info = 'AI agent, Toolbox, missions, games, restore and everything else, in its own window'; path = 'Start.bat' }
    @{ id = 'vault'; name = 'KeePassXC'; info = 'Your password vault'; path = 'KIT\apps\KeePassXC\KeePassXC.exe' }
    @{ id = 'firefox'; name = 'Firefox'; info = 'The browser on the stick, with its own bookmarks'; path = 'KIT\apps\FirefoxPortable\FirefoxPortable.exe' })
function Get-KitInfo {
    $m = @(Read-Json (Join-Path $Kit 'data\missions.json') | Where-Object { $_.text -and -not $_.done } | Sort-Object { if ($_.due) { "$($_.due)" } else { '9' } }); $f = Join-Path $Kit 'ideas\ideas.md'
    $i = @(if ([IO.File]::Exists($f)) { [IO.File]::ReadAllLines($f) | Where-Object { $_ -match '^- \*\*' } | ForEach-Object { $_ -replace '^- \*\*(.*?)\*\*\s*', '' } }); [array]::Reverse($i)
    @{ apps = @($KitApps | ForEach-Object { @{ id = $_.id; name = $_.name; info = $_.info; here = [IO.File]::Exists((Join-Path $Top $_.path)) } }); missions = @($m | Select-Object -First 8 | ForEach-Object { @{ text = "$($_.text)"; due = "$($_.due)" } }); missionCount = $m.Count; ideas = @($i | Select-Object -First 5); ideaCount = $i.Count }
}

# ---------------------------------------------------------------- the backup page
function Get-Drives {
    foreach ($d in [IO.DriveInfo]::GetDrives()) { if ($d.DriveType -in 'Fixed', 'Removable', 'Network' -and $d.IsReady) { $r = $d.RootDirectory.FullName
        @{ root = $r; label = "$($d.VolumeLabel)"; free = $d.AvailableFreeSpace; total = $d.TotalSize; fat = $d.DriveFormat -like 'FAT*'; stick = $r.TrimEnd('\') -eq $Drive; windows = Test-PcbReset $r; removable = $d.DriveType -eq 'Removable'; now = [KitPc]::Volume($st.base) -eq $r } } }
}
function Get-Rows {
    # Worked out again only when a number or a switch changed.
    $mark = "$(Get-PcbMark $st)|$($st.cfg.choice)|$(($st.cfg.on.Keys | Sort-Object | ForEach-Object { "$_$($st.cfg.on[$_])" }) -join ',')|$($st.speed -join ',')|$($st.born.Ticks)|$($st.all.Count)|$($savedNow.Count)"
    if ($mark -eq $script:rowMark) { return }
    $scans = [KitPcPart[]]@($st.all | ForEach-Object { $_.scan }); [KitPc]::Cover($scans, [bool[]]@($st.all | ForEach-Object { $true })); $max = [long]0; foreach ($s in $scans) { $max += $s.GoBytes }
    $st.states = @{}; Set-PcbTicks $st.cfg $st.all $st.speed; $sum = Get-PcbSum $st.all $st.speed
    $script:sumOut = @{ need = $sum.need; files = $sum.files; time = $sum.time; size = $sum.size; wait = $sum.wait; n = $sum.n; max = $max }
    $script:rowsOut = @(foreach ($p in $st.all) {
        $s = $p.scan; $g = Get-PcbGap $p $st; $gap = $null; if ($g) { $gap = @{ all = [bool]$g.all; kind = $g.kind; short = $g.short; text = $g.text } }; $seen = Get-PcbSeen $p $st; if ($savedNow[$p.id]) { $seen = @{ kind = 'saved'; text = 'saved just now' } }
        @{ id = $p.id; name = $p.name; info = "$($p.info)" -replace '   You added this\. X takes it off the list\.$', ''; group = Get-PcbGroup $p; on = [bool]$p.on; own = [bool]$p.own; open = [bool]$p.open; done = [bool]$s.Done; files = $s.Count; size = $s.Bytes; needFiles = $s.NeedFiles; need = $s.NeedBytes
            secs = $(if ($p.id -eq 'apps') { 30 } else { Get-PcbSeconds $s $st.speed -Need }); inside = "$($s.Inside)"; big = $s.TooBig; kind = $seen.kind; text = $seen.text; gap = $gap }
    }); $script:rowMark = $mark
}
function Get-Page {
    if (-not $job) { $st.free = [KitPc]::Free($st.base) }; Get-Rows; $free = if ($job) { [KitPc]::Free($st.base) } else { $st.free }
    $last = $null; if ($st.old) { $last = @{ when = Format-PcbWhen $st.old.info.changed; ago = Get-PcbAge $st.old.info.changed; state = "$($st.old.info.state)" } }      # a real nothing, so the page gets null
    @{ kit = $HasKit; pc = $env:COMPUTERNAME; choice = $st.cfg.choice; choices = @($PcbChoices | ForEach-Object { @{ id = $_.id; name = $_.name; info = $_.info } }); groups = @($PcbGroups.Keys | ForEach-Object { @{ id = $_; name = $PcbGroups[$_]; info = $PcbGroupInfo[$_] } }); rows = $rowsOut; sum = $sumOut
        to = @{ dir = $st.base; root = [KitPc]::Volume($st.base); free = $free; total = $st.total; windows = $st.reset; fat = $st.fat; spare = $PcbSpare; here = $free -ge 0; measured = [bool]$measured[$st.base]; label = "$(try { (New-Object IO.DriveInfo ([KitPc]::Volume($st.base))).VolumeLabel } catch { })" }
        last = $last; job = Get-JobState; queue = @($queue | ForEach-Object { @{ ids = @($_.ids); names = @($_.names) } }); result = $result }
}
function Get-Backups {
    @(foreach ($b in $st.found) { $a = Get-PcbAbout $b $st; $ready = $st.counts.Has($b.dir)
        @{ dir = $b.dir; when = $a.when; ago = $a.ago; who = $a.who; kind = $a.kind; state = $a.state; files = $a.files; size = $a.size; drive = $a.drive; summary = [IO.File]::Exists((Join-Path $b.dir 'Summary.txt'))
            parts = @(if ($ready) { Get-PcbInParts $b $st | ForEach-Object { @{ name = $_.name; files = $_.files; size = $_.size; text = Get-PcbInText $_ } } }) } })
}

# ---------------------------------------------------------------- is anyone there
$aloneFor = New-Object Diagnostics.Stopwatch
function Test-Alone {
    # True when the last page was closed 4 seconds ago. A page that only loads again is back before that.
    if ($left.Count -and -not $pages.Count -and -not $web.Uploads) { $aloneFor.Start() } else { $aloneFor.Reset() }
    $aloneFor.ElapsedMilliseconds -gt 4000
}

# ---------------------------------------------------------------- one question
function Get-Answer($path, $q) {
    $cfg = $st.cfg; $ok = @{ ok = $true }
    if (-not $job -and -not $queue.Count -and $path -in 'choice', 'switch', 'fit', 'add', 'remove', 'to') { $script:result = $null }      # a new choice, so the page shows what that costs
    switch ($path) {
        'state' { if ($q.page -and -not $left["$($q.page)"]) { $pages["$($q.page)"] = $true }; return Get-Page }
        'leave' { if ($q.page) { $left["$($q.page)"] = $true; $pages.Remove("$($q.page)") }; return $ok }      # that page was closed
        'choice' { if ($q.id -in @($PcbChoices | ForEach-Object { $_.id })) { $cfg.choice = $q.id; Write-Json $PcbFile $cfg }; return Get-Page }
        'switch' { Set-PcbTicks $cfg $st.all $st.speed; Use-PcbMine $cfg $st.all; foreach ($p in $st.all) { if ($p.id -in @($q.ids)) { $cfg.on[$p.id] = [bool]$q.on } }; Write-Json $PcbFile $cfg; return Get-Page }
        'fit' {      # leaves on what fits, the small and important rows first
            Set-PcbTicks $cfg $st.all $st.speed; Use-PcbMine $cfg $st.all; $room = $st.free - $PcbSpare
            foreach ($p in Get-PcbOrder $st.all @($st.all | Where-Object { $_.on })) { if ($p.scan.NeedBytes -le $room) { $room -= $p.scan.NeedBytes } else { $cfg.on[$p.id] = $false } }; Write-Json $PcbFile $cfg; return Get-Page }
        'drives' { return @{ drives = @(Get-Drives) } }
        'to' {
            if ($job -or $queue.Count) { throw 'Wait until the backup is finished, then choose another drive.' }
            $d = @(Get-Drives | Where-Object { $_.root -eq $q.root })[0]; if (-not $d) { throw 'That drive is not connected any more.' }
            $cfg.dest = if ($d.stick -and -not $d.windows) { '' } else { Join-Path $d.root $PcbFolder }; Write-Json $PcbFile $cfg; Read-PcbState $st -Fresh; Start-Speed; return Get-Page }
        'again' { if (-not $job) { Read-PcbState $st -Fresh; Start-Speed }; return Get-Page }
        'start' {
            if ([KitPc]::Free($st.base) -lt 0) { throw 'The drive for the backup is not connected.' }
            if ($st.reset -and -not $q.sure) { throw 'Windows is on that drive. Say first that you want to use it.' }
            Set-PcbTicks $cfg $st.all $st.speed; Add-Job @($st.all | Where-Object { $_.on } | ForEach-Object { $_.id }); return Get-Page }
        'stop' { $queue.Clear(); if ($job) { $job.stop = $true; if ($job.run) { $job.run.Stop = $true } elseif ($job.phase -eq 'looking') { foreach ($p in $job.parts) { $p.scan.Cancel = $true }; $script:job = $null; $script:later = $true } }; return Get-Page }
        'unqueue' { $n = [int]$q.at; if ($n -ge 0 -and $n -lt $queue.Count) { $queue.RemoveAt($n) }; return Get-Page }
        'guide' { Invoke-Item -LiteralPath (Join-Path $V2 'START HERE.html'); return $ok }
        'seen' { $script:result = $null; return Get-Page }
        'search' {
            if (-not "$($q.text)".Trim()) { if ($script:PcbSearch) { $script:PcbSearch.Pause = $true }; return @{ hits = @(); busy = $false } }
            $f = Start-PcbSearch $st.base; if ("$($q.text)" -ne $script:asked -or $f -ne $script:askedIn) { $script:asked = "$($q.text)"; $script:askedIn = $f; $f.Ask($script:asked) }
            $hits = @($f.Hits()); $have = @{}; foreach ($x in $cfg.folders) { $have[$x.path] = $x.id }
            return @{ text = $script:asked; busy = $f.Busy; count = $hits.Count; read = $f.Read; hits = @($hits | Select-Object -First 40 | ForEach-Object { $h = $_.Path; @{ path = $h; name = $_.Name; folder = $_.Folder; size = $_.Size; id = "$($have[$h])"; inside = "$(if (-not $have[$h]) { Get-PcbInside $st.all $h })" } }) } }
        'add' {
            # Only something the search on this PC found.
            $h = if ($script:PcbSearch) { @($script:PcbSearch.Hits() | Where-Object { $_.Path -eq $q.path })[0] }; if (-not $h) { throw 'Search for it again first.' }
            $why = if ("$($h.Path)\" -like "$($env:SystemRoot)\*") { 'that is Windows itself' } else { [KitPc]::WhyNot($h.Path) }; if ($why) { throw "$($h.Name) is not added: $why." }
            Set-PcbTicks $cfg $st.all $st.speed; Add-PcbPick $cfg $st.all $h.Path -File:(-not $h.Folder); Read-PcbState $st; return Get-Page }
        'remove' { if ($q.id -in @($cfg.folders | ForEach-Object { $_.id })) { Remove-PcbPick $cfg $q.id; Read-PcbState $st }; return Get-Page }
        'backups' { if (-not $job) { Update-PcbFound $st }; return @{ backups = @(Get-Backups) } }
        'openbackup' { $b = @($st.found | Where-Object { $_.dir -eq $q.dir })[0]; if (-not $b) { throw 'That backup is not there any more.' }; Invoke-Item -LiteralPath $(if ($q.summary) { Join-Path $b.dir 'Summary.txt' } else { $b.dir }); return $ok }
        'drop' { return Get-Drop }
        'openlast' { if (-not $result.dir -or -not [IO.Directory]::Exists($result.dir)) { throw 'That backup is not there any more.' }; Invoke-Item -LiteralPath $(if ($q.summary) { Join-Path $result.dir 'Summary.txt' } else { $result.dir }); return $ok }
        'opendrop' { [void][IO.Directory]::CreateDirectory($web.DropDir); Invoke-Item -LiteralPath $web.DropDir; return $ok }
        'drive' {
            $d = Get-DriveCfg; if ($null -ne $q.link) { $l = "$($q.link)".Trim(); if ($l -and $l -notmatch '^https://drive\.google\.com/[^\s"<>]*$') { throw 'Paste a link that starts with https://drive.google.com/' }; $d.link = $l }
            if ($q.to -in 'app', 'stick') { $d.to = $q.to }; Write-Json $DriveFile $d; Update-DropDir; return Get-Drop }
        'kit' { return Get-KitInfo }
        'run' { $a = @($KitApps | Where-Object { $_.id -eq $q.id })[0]; $p = if ($a) { Join-Path $Top $a.path }; if (-not $p -or -not [IO.File]::Exists($p)) { throw 'That is not on this drive yet.' }; Start-Process -FilePath $p -WorkingDirectory (Split-Path $p); return $ok }
        'quit' { if (($job -or $queue.Count -or $web.Uploads) -and -not $q.sure) { throw 'It is still copying.' }; if ($job) { $queue.Clear(); $job.stop = $true; if ($job.run) { $job.run.Stop = $true; while (-not $job.run.Finished) { Start-Sleep -Milliseconds 40 }; Complete-Job } }; $script:quit = $true; return $ok }
        default { throw 'The kit does not know that question.' }
    }
}
function Invoke-Asks($wait) {
    # Answers everything that was asked. True when there was something.
    $any = $false; $a = $web.Next($wait)
    while ($a) {
        $any = $true
        try { $q = if ($a.Body) { $a.Body | ConvertFrom-Json } else { @{} }; $a.Reply = ConvertTo-Json -InputObject (Get-Answer $a.Path $q) -Depth 7 -Compress } catch { $a.Code = 400; $a.Reply = @{ error = "$($_.Exception.Message)" } | ConvertTo-Json -Compress }
        [void]$a.Done.Set(); $a = $web.Next(0)
    }
    $any
}
