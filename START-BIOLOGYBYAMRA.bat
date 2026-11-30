@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js (18+) суулгаагүй байна: https://nodejs.org & pause & exit /b 1)
set NO_TUNNEL=1
if "%PORT%"=="" set PORT=3000
start "" http://localhost:%PORT%/teacher
node server.js
pause
