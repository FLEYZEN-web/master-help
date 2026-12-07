#!/bin/bash
set -e

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

if [ ! -f ".env.local" ] && [ -f ".env.example" ]; then
  cp .env.example .env.local
  echo "Создан .env.local из .env.example — при необходимости задайте ADMIN_USERNAME, ADMIN_PASSWORD и ADMIN_SESSION_SECRET."
fi

if [ ! -d "node_modules" ]; then
  echo "Устанавливаю зависимости (npm install)..."
  npm install
fi

echo "Запускаю сервер Мастер Хелп (http://localhost:3000)..."
(
  for _ in $(seq 1 40); do
    if curl -sf "http://localhost:3000" >/dev/null 2>&1; then
      open "http://localhost:3000"
      exit 0
    fi
    sleep 1
  done
) &

npm run dev
