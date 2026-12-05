#!/bin/bash
set -e

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
PROJECT_DIR="/Users/new/Documents/projects/real-orders/1-handyman"

cd "$PROJECT_DIR"

if [ ! -f ".env.local" ] && [ -f ".env.example" ]; then
  cp .env.example .env.local
fi

if [ ! -d "node_modules" ]; then
  echo "Устанавливаю зависимости (npm install)..."
  npm install
fi

echo "Запускаю сайт Мастер Хелп (http://localhost:3000)..."
(sleep 3 && open "http://localhost:3000") &

npm run dev
