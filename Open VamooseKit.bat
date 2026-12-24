@echo off
rem VamooseKit: double-click this file. It opens the kit as a page in your browser.
setlocal
set "HELPER=%~dp0app\helper.ps1"
set "PS=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
if not exist "%HELPER%" (
  echo.
  echo   The app folder is missing. It must be next to this file.
  pause
  exit /b 1
)
start "VamooseKit helper" /min "%PS%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%HELPER%"
