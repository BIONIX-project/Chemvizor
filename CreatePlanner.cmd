@echo off
cd /d "%~dp0api" || exit /b 1
.venv\Scripts\python.exe -m app.cli planner --role planner
pause
