@echo off
cd /d "%~dp0"
if not exist backend\node_modules (
  echo First time setup, please wait a minute...
  call npm run setup
)
start "Yatri Backend" cmd /k "cd /d %~dp0backend && npm run dev"
start "Yatri Website" cmd /k "cd /d %~dp0frontend && npm run dev"
timeout /t 8 >nul
start http://localhost:5173
