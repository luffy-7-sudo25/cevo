@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org & pause & exit /b)
start "" /min cmd /c "ping -n 3 127.0.0.1 >nul & start http://localhost:3000"
node server.js
pause
