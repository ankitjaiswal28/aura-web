@echo off
REM AURA web: setup + build + production server (Windows)
setlocal
cd /d "%~dp0.."
echo === AURA web setup (prod) ===

where npm >nul 2>&1 || (echo [ERROR] Node.js not found. Install Node.js 20.9 or newer. & exit /b 1)

call npm ci || (echo [ERROR] npm ci failed. Stop any running dev server and try again. & exit /b 1)

if not exist .env.local if exist .env.local.example (
  copy .env.local.example .env.local >nul
  echo Created .env.local from .env.local.example.
)

call npm run build || (echo [ERROR] build failed & exit /b 1)

echo Starting AURA web production server
call npm start -- %*
endlocal
