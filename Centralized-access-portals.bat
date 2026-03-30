@echo off
setlocal

REM Run from this BAT file's folder so npm scripts resolve correctly
cd /d "%~dp0"

REM Ensure npm is available
where npm >nul 2>nul
if errorlevel 1 (
  echo.
  echo npm was not found. Install Node.js ^(includes npm^) and try again.
  pause
  exit /b 1
)

REM Ensure this is the project root (must contain package.json)
if not exist package.json (
  echo.
  echo package.json not found in %cd%
  echo Move this BAT file to the project root folder and try again.
  pause
  exit /b 1
)

echo Starting Centralized Access Portals (backend + frontend)...
call npm run start

if errorlevel 1 (
  echo.
  echo Failed to start. Make sure Node.js and dependencies are installed.
  pause
  exit /b 1
)

endlocal
