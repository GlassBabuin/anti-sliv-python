# 🏗️ АНТИСЛИВ — Архитектура и план разработки

> **Стек**: Python + FastAPI (backend), React + Vite (frontend), Gemini 2.5 Flash (AI), Supabase (DB), Proxy Manager v6.0  
> **Дата**: 11.06.2026  

---

## 1. Структура проекта

```
anti-sliv/
├── README.md
├── LICENSE
├── .gitignore
├── .env.example
├── docker-compose.yml
├── docs/
│   ├── CONCEPT.md              # Главный концепт
│   ├── DESIGN_SYSTEM.md        # Дизайн-система
│   ├── ARCHITECTURE.md         # Этот файл
│   └── CONTRIBUTING.md         # Правила контрибьюции
│
├── frontend/                   # React + Vite
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css           # Глобальные стили + CSS variables
│       ├── components/
│       │   ├── ui/             # Переиспользуемые компоненты
│       │   │   ├── Button.jsx
│       │   │   ├── Card.jsx
│       │   │   ├── Input.jsx
│       │   │   ├── Textarea.jsx
│       │   │   ├── Badge.jsx
│       │   │   ├── Modal.jsx
│       │   │   ├── Toast.jsx
│       │   │   ├── Skeleton.jsx
│       │   │   ├── Tooltip.jsx
│       │   │   └── ProgressBar.jsx
│       │   ├── layout/
│       │   │   ├── Navbar.jsx
│       │   │   ├── Footer.jsx
│       │   │   └── Layout.jsx
│       │   ├── essay/
│       │   │   ├── EssayInput.jsx
│       │   │   ├── ResultPanel.jsx
│       │   │   ├── CriteriaTable.jsx
│       │   │   ├── ErrorHighlight.jsx
│       │   │   ├── DiffViewer.jsx
│       │   │   └── OcrUpload.jsx
│       │   ├── dashboard/
│       │   │   ├── StatsCards.jsx
│       │   │   ├── ProgressChart.jsx
│       │   │   ├── Heatmap.jsx
│       │   │   ├── Achievements.jsx
│       │   │   └── PersonalPlan.jsx
│       │   ├── trainer/
│       │   │   ├── StepNavigator.jsx
│       │   │   ├── TheoryCard.jsx
│       │   │   └── ExercisePanel.jsx
│       │   └── chat/
│       │       ├── ChatWindow.jsx
│       │       └── MessageBubble.jsx
│       ├── pages/
│       │   ├── Home.jsx          # Landing
│       │   ├── Checker.jsx       # Страница проверки
│       │   ├── Results.jsx       # Детальный результат
│       │   ├── Dashboard.jsx     # Личный кабинет
│       │   ├── Trainer.jsx       # Тренажёр
│       │   ├── Tutor.jsx         # Панель репетитора
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   └── NotFound.jsx
│       ├── hooks/
│       │   ├── useAuth.js
│       │   ├── useEssay.js
│       │   ├── useProgress.js
│       │   ├── useChat.js
│       │   └── useTheme.js
│       ├── stores/               # Zustand
│       │   ├── authStore.js
│       │   ├── essayStore.js
│       │   └── uiStore.js
│       ├── lib/
│       │   ├── api.js            # API client
│       │   ├── supabase.js       # Supabase client
│       │   └── utils.js          # Helpers
│       └── animations/           # Framer Motion variants
│           └── variants.js
│
├── backend/                      # Python + FastAPI
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   └── app/
│       ├── main.py               # Точка входа
│       ├── config.py             # Настройки
│       ├── api/
│       │   ├── __init__.py
│       │   ├── v1/
│       │   │   ├── essay.py      # /api/v1/essay/*
│       │   │   ├── user.py       # /api/v1/user/*
│       │   │   ├── analytics.py  # /api/v1/analytics/*
│       │   │   ├── chat.py       # /api/v1/chat/*
│       │   │   ├── trainer.py    # /api/v1/trainer/*
│       │   │   └── tutor.py      # /api/v1/tutor/*
│       │   └── dependencies.py
│       ├── services/
│       │   ├── __init__.py
│       │   ├── gemini_service.py       # AI-проверка
│       │   ├── ocr_service.py          # OCR
│       │   ├── scoring_service.py      # Подсчёт баллов
│       │   ├── achievement_service.py  # Достижения
│       │   ├── chat_service.py         # AI-репетитор
│       │   ├── analytics_service.py    # Аналитика
│       │   ├── diff_service.py         # Сравнение версий
│       │   ├── anti_cheat_service.py   # Анти-слив
│       │   └── notification_service.py # Уведомления
│       ├── models/
│       │   ├── __init__.py
│       │   ├── essay.py        # Pydantic модели
│       │   ├── user.py
│       │   ├── achievement.py
│       │   └── analytics.py
│       ├── db/
│       │   ├── __init__.py
│       │   ├── supabase.py     # Supabase клиент
│       │   └── redis.py        # Redis клиент
│       ├── proxy/
│       │   ├── __init__.py
│       │   ├── manager.py      # Интеграция Proxy Manager
│       │   └── config.py       # Настройки прокси
│       └── utils/
│           ├── __init__.py
│           ├── validators.py
│           └── helpers.py
│
└── shared/
    ├── rubrics/
    │   ├── russian_ege_27.json  # Критерии ФИПИ
    │   ├── literature.json
    │   ├── social_studies.json
    │   └── english.json
    ├── prompts/
    │   ├── check_essay.txt      # Промпт проверки
    │   ├── generate_feedback.txt
    │   ├── chat_tutor.txt
    │   └── generate_topics.txt
    └── schemas/
        ├── essay_result.json    # JSON Schema результата
        └── user_progress.json
```

---

## 2. Backend архитектура

### 2.1 FastAPI приложение

```python
# app/main.py
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import essay, user, analytics, chat, trainer, tutor
from app.proxy.manager import ensure_proxy_active, start_proxy_background

@asynccontextmanager
async def lifespan(app: FastAPI):
    # STARTUP
    print("🚀 Запуск АНТИСЛИВ...")

    # 1. Активируем прокси
    proxy_ok = await ensure_proxy_active()
    if not proxy_ok:
        print("⚠️ Прокси не активен — запросы к Gemini могут не работать")
    else:
        print("✅ Пркси активен")

    # 2. Запускаем мониторинг прокси
    import asyncio
    asyncio.create_task(start_proxy_background())

    yield

    # SHUTDOWN
    print("⛔ Остановка АНТИСЛИВ...")

app = FastAPI(
    title="АНТИСЛИВ API",
    description="AI-ассистент подготовки к ЕГЭ по сочинениям",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://anti-sliv.ru"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Роуты
app.include_router(essay.router, prefix="/api/v1/essay", tags=["Essay"])
app.include_router(user.router, prefix="/api/v1/user", tags=["User"])
app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["Analytics"])
app.include_router(chat.router, prefix="/api/v1/chat", tags=["Chat"])
app.include_router(trainer.router, prefix="/api/v1/trainer", tags=["Trainer"])
app.include_router(tutor.router, prefix="/api/v1/tutor", tags=["Tutor"])

@app.get("/health")
async def health():
    return {"status": "ok", "version": "1.0.0"}
```

### 2.2 Gemini Service

```python
# app/services/gemini_service.py
import os
import json
import asyncio
from google import genai
from google.genai import types
from app.models.essay import EssayResult
from app.db.redis import redis_client

GEMINI_MODEL = "gemini-2.5-flash"
CACHE_TTL = 86400  # 24 часа

class GeminiService:
    def __init__(self):
        self.client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
        self._system_prompt = self._load_prompt("check_essay.txt")
        self._chat_prompt = self._load_prompt("chat_tutor.txt")

    def _load_prompt(self, filename: str) -> str:
        path = os.path.join("shared", "prompts", filename)
        with open(path, "r", encoding="utf-8") as f:
            return f.read()

    async def check_essay(self, text: str, subject: str = "russian") -> EssayResult:
        # 1. Проверяем кэш
        cache_key = f"essay:{hash(text)}"
        cached = await redis_client.get(cache_key)
        if cached:
            return EssayResult.model_validate_json(cached)

        # 2. Формируем запрос
        prompt = f"{self._system_prompt}\n\nПредмет: {subject}\n\nТекст сочинения:\n{text}"

        # 3. Вызываем Gemini (через прокси, os.environ установлен)
        response = await asyncio.to_thread(
            self.client.models.generate_content,
            model=GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.3,
                max_output_tokens=4096,
                response_mime_type="application/json",
            ),
        )

        # 4. Парсим результат
        result_data = json.loads(response.text)
        result = EssayResult(**result_data)

        # 5. Кэшируем
        await redis_client.setex(cache_key, CACHE_TTL, result.model_dump_json())

        return result

    async def chat_ask(self, question: str, context: dict) -> str:
        prompt = f"{self._chat_prompt}\n\nКонтекст проверки: {json.dumps(context, ensure_ascii=False)}\n\nВопрос ученика: {question}"

        response = await asyncio.to_thread(
            self.client.models.generate_content,
            model=GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.7,
                max_output_tokens=2048,
            ),
        )

        return response.text

    async def generate_topics(self, subject: str, difficulty: str, count: int = 5) -> list:
        prompt = f"Сгенерируй {count} тем для сочинения ЕГЭ по предмету '{subject}', уровень сложности: {difficulty}. Формат: JSON массив объектов {{topic, text_snippet, hints}}."

        response = await asyncio.to_thread(
            self.client.models.generate_content,
            model=GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.8,
                max_output_tokens=4096,
                response_mime_type="application/json",
            ),
        )

        return json.loads(response.text)
```

### 2.3 Achievement Service

```python
# app/services/achievement_service.py
from app.db.supabase import supabase

ACHIEVEMENTS = {
    "first_check": {"name": "Первый шаг", "xp": 50, "desc": "Первая проверка сочинения"},
    "five_checks": {"name": "Писатель", "xp": 100, "desc": "5 проверок сочинений"},
    "ten_checks": {"name": "Практик", "xp": 200, "desc": "10 проверок сочинений"},
    "streak_7": {"name": "На огне 🔥", "xp": 150, "desc": "7 дней подряд"},
    "score_20": {"name": "Отличник", "xp": 250, "desc": "20+ баллов за сочинение"},
    "score_perfect": {"name": "Эксперт", "xp": 500, "desc": "Максимальный балл"},
    "improvement_3": {"name": "Рост", "xp": 200, "desc": "Улучшение на 3+ балла"},
    "trainer_complete": {"name": "Знаток", "xp": 300, "desc": "Пройден весь тренажёр"},
    "diff_used": {"name": "Работа над ошибками", "xp": 150, "desc": "Использован diff-режим"},
    "exam_mode": {"name": "Экзаменатор", "xp": 100, "desc": "Пройден режим экзамена"},
}

class AchievementService:
    async def check_and_unlock(self, user_id: str, event: str, data: dict) -> list:
        unlocked = []

        if event == "essay_checked":
            count = data.get("total_checks", 0)
            score = data.get("score", 0)

            if count >= 1 and not await self._has(user_id, "first_check"):
                unlocked.append(await self._unlock(user_id, "first_check"))
            if count >= 5 and not await self._has(user_id, "five_checks"):
                unlocked.append(await self._unlock(user_id, "five_checks"))
            if count >= 10 and not await self._has(user_id, "ten_checks"):
                unlocked.append(await self._unlock(user_id, "ten_checks"))
            if score >= 20 and not await self._has(user_id, "score_20"):
                unlocked.append(await self._unlock(user_id, "score_20"))
            if score >= 22 and not await self._has(user_id, "score_perfect"):
                unlocked.append(await self._unlock(user_id, "score_perfect"))

        elif event == "streak_updated":
            streak = data.get("streak", 0)
            if streak >= 7 and not await self._has(user_id, "streak_7"):
                unlocked.append(await self._unlock(user_id, "streak_7"))

        return unlocked

    async def _has(self, user_id: str, key: str) -> bool:
        result = supabase.table("achievements").select("id").eq("user_id", user_id).eq("achievement_key", key).execute()
        return len(result.data) > 0

    async def _unlock(self, user_id: str, key: str) -> dict:
        achievement = ACHIEVEMENTS[key]
        supabase.table("achievements").insert({
            "user_id": user_id,
            "achievement_key": key,
        }).execute()

        # Добавляем XP
        supabase.table("users").update({
            "xp": supabase.rpc("increment_xp", {"uid": user_id, "amount": achievement["xp"]})
        }).eq("id", user_id).execute()

        return {**achievement, "key": key}
```

---

## 3. Frontend архитектура

### 3.1 Zustand Stores

```javascript
// src/stores/essayStore.js
import { create } from 'zustand'

export const useEssayStore = create((set, get) => ({
  // State
  text: '',
  subject: 'russian',
  essayType: 'ege_27',
  result: null,
  isLoading: false,
  error: null,
  history: [],

  // Actions
  setText: (text) => set({ text }),
  setSubject: (subject) => set({ subject }),
  setEssayType: (essayType) => set({ essayType }),

  checkEssay: async () => {
    const { text, subject } = get()
    if (!text.trim()) return

    set({ isLoading: true, error: null })
    try {
      const response = await fetch('/api/v1/essay/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, subject }),
      })
      const result = await response.json()
      set({ result, isLoading: false })
    } catch (err) {
      set({ error: err.message, isLoading: false })
    }
  },

  saveToHistory: (result) => {
    set((state) => ({
      history: [result, ...state.history].slice(0, 50),
    }))
  },
}))
```

### 3.2 Framer Motion Animations

```javascript
// src/animations/variants.js
export const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
  },
  exit: { opacity: 0, y: -20, transition: { duration: 0.2 } },
}

export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
}

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 300, damping: 20 },
  },
}

export const slideInRight = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
  },
}
```

---

## 4. База данных (Supabase SQL)

```sql
-- Включить Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE essays ENABLE ROW LEVEL SECURITY;
ALTER TABLE errors ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE tutor_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE tutor_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_sessions ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can read own essays" ON essays
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own essays" ON essays
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Function для обновления streak
CREATE OR REPLACE FUNCTION update_user_streak()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.date = CURRENT_DATE THEN
    UPDATE users SET streak = streak + 1 WHERE id = NEW.user_id;
  ELSIF NEW.date = CURRENT_DATE - INTERVAL '1 day' THEN
    UPDATE users SET streak = 1 WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_streak
  AFTER INSERT ON daily_progress
  FOR EACH ROW
  EXECUTE FUNCTION update_user_streak();

-- Function для подсчёта XP и уровня
CREATE OR REPLACE FUNCTION calculate_level(xp INTEGER)
RETURNS INTEGER AS $$
BEGIN
  RETURN FLOOR(1 + SQRT(xp / 100));
END;
$$ LANGUAGE plpgsql;
```

---

## 5. Proxy Manager интеграция

```python
# app/proxy/manager.py
import os
import sys
import asyncio
import logging
from pathlib import Path

logger = logging.getLogger(__name__)

# Добавляем путь к proxy_manager.py
PROJECT_ROOT = Path(__file__).parent.parent.parent.parent
PROXY_MANAGER_PATH = PROJECT_ROOT / "proxy_manager" / "proxy_manager.py"

async def ensure_proxy_active() -> bool:
    """Гарантирует что прокси активен перед стартом бэкенда"""
    try:
        sys.path.insert(0, str(PROXY_MANAGER_PATH.parent))
        from proxy_manager import ensure_proxy_active as _ensure
        return await _ensure()
    except Exception as e:
        logger.error(f"❌ Proxy Manager error: {e}")
        return False

async def start_proxy_background():
    """Запускает мониторинг прокси в фоне"""
    try:
        sys.path.insert(0, str(PROXY_MANAGER_PATH.parent))
        from proxy_manager import start_proxy_background as _start
        await _start()
    except Exception as e:
        logger.error(f"❌ Proxy monitor error: {e}")
```

---

## 6. Docker Compose

```yaml
version: '3.8'

services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "5173:5173"
    environment:
      - VITE_API_URL=http://backend:8000
      - VITE_SUPABASE_URL=${SUPABASE_URL}
      - VITE_SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY}
    depends_on:
      - backend

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - GEMINI_API_KEY=${GEMINI_API_KEY}
      - SUPABASE_URL=${SUPABASE_URL}
      - SUPABASE_KEY=${SUPABASE_KEY}
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  redis_data:
```

---

## 7. Environment Variables

```bash
# .env.example

# Gemini AI
GEMINI_API_KEY=your_gemini_api_key_here

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_key

# Redis
REDIS_URL=redis://localhost:6379

# App
APP_ENV=development
APP_SECRET_KEY=your-secret-key
CORS_ORIGINS=http://localhost:5173,https://anti-sliv.ru

# Proxy Manager (опционально)
PROXY_SUBSCRIPTION_URLS=...
```

---

## 8. План разработки по спринтам

### Спринт 1 (Неделя 1-2): Foundation
- [ ] Настройка проекта (frontend + backend)
- [ ] Дизайн-система (CSS variables, UI компоненты)
- [ ] Supabase: таблицы, политики, функции
- [ ] Авторизация (Supabase Auth)
- [ ] Базовый роутинг

### Спринт 2 (Неделя 3-4): Core Checking
- [ ] Страница проверки (ввод текста)
- [ ] Gemini API интеграция
- [ ] Парсинг JSON результата
- [ ] Отображение таблицы критериев
- [ ] Proxy Manager интеграция
- [ ] Кэширование результатов (Redis)

### Спринт 3 (Неделя 5-6): Dashboard
- [ ] Личный кабинет
- [ ] График прогресса (Recharts)
- [ ] Тепловая карта ошибок
- [ ] История проверок
- [ ] Streak система

### Спринт 4 (Неделя 7-8): Learning
- [ ] Тренажёр (пошаговый)
- [ ] Diff-режим
- [ ] Банк аргументов
- [ ] Генератор тем
- [ ] Система достижений

### Спринт 5 (Неделя 9-10): Advanced
- [ ] AI-чат-репетитор
- [ ] Режим экзамена
- [ ] OCR рукописного текста
- [ ] Анти-слив детектор
- [ ] PDF-отчёты

### Спринт 6 (Неделя 11-12): Polish
- [ ] Тёмная тема
- [ ] Мобильная адаптация
- [ ] Анимации (Framer Motion)
- [ ] SEO
- [ ] Деплой production

---

## 9. CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
      - run: pip install -r backend/requirements.txt
      - run: cd backend && python -m pytest

  build-frontend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: cd frontend && npm ci && npm run build

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t anti-sliv-backend ./backend
      - run: docker push anti-sliv-backend
      # Deploy to Railway/Render
```

---

*Этот документ — живой. Обновляйте по мере развития проекта.*
