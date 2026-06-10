#!/usr/bin/env bash
# ============================================================
# Anti-Sliv — Запуск проекта
# ============================================================

set -e

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║          АНТИСЛИВ — Запуск проекта           ║"
echo "║     Проверь сочинение. Сдай на максимум.     ║"
echo "╚══════════════════════════════════════════════╝"
echo ""

# Определяем корень проекта
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$PROJECT_ROOT/backend"
FRONTEND_DIR="$PROJECT_ROOT/frontend"

# Проверка Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 не найден. Установите Python 3.12+"
    exit 1
fi

PYTHON_VERSION=$(python3 -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")')
echo "✅ Python $PYTHON_VERSION"

# Проверка Node
if ! command -v node &> /dev/null; then
    echo "❌ Node.js не найден. Установите Node.js 18+"
    exit 1
fi

NODE_VERSION=$(node -v)
echo "✅ Node.js $NODE_VERSION"

# Проверка .env
if [ ! -f "$BACKEND_DIR/.env" ]; then
    echo "⚠️  .env не найден. Создаю из .env.example..."
    if [ -f "$BACKEND_DIR/.env.example" ]; then
        cp "$BACKEND_DIR/.env.example" "$BACKEND_DIR/.env"
        echo "✅ .env создан. Заполните GEMINI_API_KEYS для AI-проверки."
    else
        echo "❌ .env.example не найден!"
        exit 1
    fi
fi

# Backend
echo ""
echo "📦 Установка зависимостей backend..."
cd "$BACKEND_DIR"
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
pip install -q -r requirements.txt

# Frontend
echo ""
echo "📦 Установка зависимостей frontend..."
cd "$FRONTEND_DIR"
if [ ! -d "node_modules" ]; then
    npm install
fi

echo ""
echo "🚀 Запуск backend на http://localhost:8000"
echo "🚀 Запуск frontend на http://localhost:5173"
echo ""
echo "📖 API Docs: http://localhost:8000/docs"
echo ""

# Запуск в фоне
cd "$BACKEND_DIR"
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

cd "$FRONTEND_DIR"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "🎉 Серверы запущены! (PID: backend=$BACKEND_PID, frontend=$FRONTEND_PID)"
echo "   Нажмите Ctrl+C для остановки."
echo ""

# Ожидание завершения
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT TERM
wait
