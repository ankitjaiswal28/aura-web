#!/bin/sh
# AURA web: setup + dev server (macOS / Linux)
set -e
cd "$(dirname "$0")/.."
echo "=== AURA web setup (dev) ==="

command -v npm >/dev/null 2>&1 || { echo "[ERROR] Node.js not found. Install Node.js 20.9 or newer."; exit 1; }

npm install

if [ ! -f .env.local ] && [ -f .env.local.example ]; then
  cp .env.local.example .env.local
  echo "Created .env.local from .env.local.example."
fi

echo "Starting AURA web dev server"
exec npm run dev -- "$@"
