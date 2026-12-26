# VamooseKit: the helper behind the page in your browser. "Open VamooseKit.bat" starts it.
# The page shows and asks. This file decides, and the backup engine (engine\pcbackup-*.ps1) looks, copies and checks.
# It works on its own. When the full USB Kit (a KIT folder) is next to this folder, backups are shared with it and its tab is shown.
# Keep this file plain ASCII: PowerShell 5.1 misreads other characters without a BOM.
param([int]$Port = 47810, [switch]$NoBrowser, [string]$TestPlaces)      # -TestPlaces: a JSON file with made-up folders, for tests
$ErrorActionPreference = 'Stop'

function Show-Problem($text) { Add-Type -AssemblyName System.Windows.Forms; [void][Windows.Forms.MessageBox]::Show($text, 'VamooseKit') }
if ($ExecutionContext.SessionState.LanguageMode -ne 'FullLanguage') { Write-Host 'This PC restricts PowerShell scripts, so the kit cannot run here.'; Start-Sleep 20; exit 1 }

# Not on the stick: Windows does not eject a drive that is the current folder of a program, and the browser opened below gets the same folder.
if ($TestPlaces) { $TestPlaces = (Resolve-Path -LiteralPath $TestPlaces).ProviderPath }
Set-Location -LiteralPath $env:SystemRoot; [Environment]::CurrentDirectory = $env:SystemRoot

# ---------------------------------------------------------------- what the kit's files need
$V2 = Split-Path -Parent $PSScriptRoot; $up = Split-Path -Parent $V2; $HasKit = [bool]($up -and (Test-Path -LiteralPath (Join-Path $up 'KIT\launcher\pcbackup.ps1')))      # at the top of a drive there is no folder above
$Top = if ($HasKit) { $up } else { $V2 }; $Kit = Join-Path $Top 'KIT'; $Engine = Join-Path $PSScriptRoot 'engine'; $Data = Join-Path $PSScriptRoot 'data'; $Tmp = Join-Path $Data 'tmp'
$Drive = Split-Path -Qualifier $V2; $Utf8 = New-Object Text.UTF8Encoding $false; $E = [string][char]27; $C = @{}; $Set = @{ animations = $true }
function Read-Json($file) {
    if (-not (Test-Path -LiteralPath $file)) { return }
    try { ([IO.File]::ReadAllText($file) | ConvertFrom-Json) | ForEach-Object { $_ } | Where-Object { $null -ne $_ } } catch { Copy-Item -LiteralPath $file "$file.damaged-$([DateTime]::Now.ToString('yyyyMMddHHmmss'))" }
}
function Write-Json($file, $what) {
    # Written beside the old file first, so pulling the stick out cannot leave half a file.
    [void][IO.Directory]::CreateDirectory((Split-Path $file)); [IO.File]::WriteAllText("$file.new", ($what | ConvertTo-Json -Depth 6), $Utf8)
    if ([IO.File]::Exists($file)) { [IO.File]::Replace("$file.new", $file, [NullString]::Value) } else { [IO.File]::Move("$file.new", $file) }
}
function Format-Size($n) { if ($n -ge 1GB) { "$([Math]::Round($n / 1GB, 1)) GB" } elseif ($n -ge 1MB) { "$([Math]::Round($n / 1MB)) MB" } else { "$([Math]::Ceiling($n / 1KB)) KB" } }
function Get-Cut($text, $n) { $text = "$text" -replace '[\x00-\x1f\x7f-\x9f]', ' '; if ($text.Length -gt $n) { $text.Substring(0, $n - 3) + '...' } else { $text } }
function Get-TaskName($text) {
    # Must stay the same as in the full USB Kit: the names of folders in a backup are made with it.
    $s = ("$text" -replace '[\x00-\x1f\x7f-\x9f<>:"/\\|?*]', ' ' -replace '\s+', ' ').Trim(' ', '.'); if ($s.Length -gt 40) { $s = $s.Substring(0, 40).TrimEnd(' ', '.') }; if ($s) { $s } else { 'task' }
}

# ---------------------------------------------------------------- one helper at a time
$RunFile = Join-Path $Data 'running.json'
$lock = New-Object Threading.Mutex $false, "Local\UsbKitV2-$((Get-TaskName $V2) -replace ' ', '-')"
try { $mine = $lock.WaitOne(0) } catch [Threading.AbandonedMutexException] { $mine = $true }
if (-not $mine) {      # it is open already: only show the page again
    $r = @(Read-Json $RunFile)[0]; if ($r.url -match '^http://localhost:\d+/#[0-9a-f]+$') { Start-Process $r.url } else { Show-Problem 'The kit is starting already. Try again in a few seconds.' }; exit
}
try {
    if (-not (Test-Path -LiteralPath (Join-Path $Engine 'pcbackup.ps1'))) { throw 'The folder app\engine is missing. Copy the whole kit to the drive again.' }
    . (Join-Path $Engine 'pcbackup.ps1'); . (Join-Path $PSScriptRoot 'web.ps1'); . (Join-Path $PSScriptRoot 'backup.ps1'); . (Join-Path $PSScriptRoot 'answers.ps1')
    Start-PcEngine
    if ($TestPlaces) { $j = [IO.File]::ReadAllText($TestPlaces) | ConvertFrom-Json; $script:PcbPlaces = [ordered]@{}; foreach ($p in $j.PSObject.Properties) { $script:PcbPlaces[$p.Name] = "$($p.Value)" } }
    $web = New-Object KitWeb (Join-Path $PSScriptRoot 'page'), $Port; Update-DropDir
    $url = "http://localhost:$($web.Port)/#$($web.Token)"; Write-Json $RunFile @{ url = $url }
    $Host.UI.RawUI.WindowTitle = 'VamooseKit helper - keep this open'
    Write-Host "`n  VamooseKit is open in your browser.`n`n  Keep this window: it does the copying.`n  To stop, press Finish or close the page. Then you can eject the drive.`n"
    if (-not $NoBrowser) { Start-Process $url }
    Start-PcbNotes; $st = @{ cfg = Get-PcbChoice; all = @(); rows = @() }; Read-PcbState $st -Fresh; Start-Speed
    $quit = $false; $idle = 0
    while (-not $quit) {
        if (Invoke-Asks 150) { $idle = 0 } elseif (-not $job -and -not $web.Uploads) { $idle++ }
        try { Step-Job } catch { Stop-JobWith "$($_.Exception.Message)" }
        if (Test-Alone) {      # stop as Finish does, so the drive can be ejected
            try { [void](Get-Answer 'quit' @{ sure = $true }) } catch { }; break }
        if ($idle -gt 2000) { break }      # five minutes without a word, such as after a crash of the browser. A page in the background still asks once a minute
    }
} catch { Show-Problem "The kit could not start or had to stop.`n`n$($_.Exception.Message)" }
finally {
    if ($job.run) { $job.run.Stop = $true; while (-not $job.run.Finished) { Start-Sleep -Milliseconds 50 } }
    if ($web) { $web.Quit() }; Remove-Item -LiteralPath $RunFile -ErrorAction SilentlyContinue; $lock.ReleaseMutex()
}
