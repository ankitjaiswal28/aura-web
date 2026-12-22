@echo off
REM AURA web: setup + dev server (Windows)
setlocal
cd /d "%~dp0.."
echo === AURA web setup (dev) ===

where npm >nul 2>&1 || (echo [ERROR] Node.js not found. Install Node.js 20.9 or newer. & exit /b 1)

call npm install || (echo [ERROR] npm install failed & exit /b 1)

if not exist .env.local if exist .env.local.example (
  copy .env.local.example .env.local >nul
  echo Created .env.local from .env.local.example.
)

echo Starting AURA web dev server
call npm run dev -- %*
endlocal
