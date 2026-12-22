#!/bin/sh
# AURA web: setup + build + production server (macOS / Linux)
set -e
cd "$(dirname "$0")/.."
echo "=== AURA web setup (prod) ==="

command -v npm >/dev/null 2>&1 || { echo "[ERROR] Node.js not found. Install Node.js 20.9 or newer."; exit 1; }

npm ci

if [ ! -f .env.local ] && [ -f .env.local.example ]; then
  cp .env.local.example .env.local
  echo "Created .env.local from .env.local.example."
fi

npm run build

echo "Starting AURA web production server"
exec npm start -- "$@"
