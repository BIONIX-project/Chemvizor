@echo off
setlocal
set "PSModulePath="
cd /d "%~dp0"
powershell.exe -NoProfile -File "%~dp0Launch.ps1" -Stop
if errorlevel 1 pause
