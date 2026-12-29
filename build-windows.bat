@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Please install it from https://nodejs.org
  pause
  exit /b 1
)
if not exist node_modules call npm ci
if errorlevel 1 goto fail
call npm run build
if errorlevel 1 goto fail
start "" "dist\index.html"
echo Done. Upload everything inside the dist folder to the web server.
pause
exit /b 0
:fail
echo Build failed. See the message above. The dist folder was not updated.
pause
exit /b 1
