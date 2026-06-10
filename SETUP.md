# 🚀 ANTI-SLIV — Инструкция по запуску в PyCharm

> **Версия**: 6.0 Final  
> **Дата**: 11.06.2026  
> **Python**: 3.12+  
> **Node.js**: 18+

---

## 📋 Что делает проект

**Anti-Sliv** — AI-платформа для проверки сочинений ЕГЭ по русскому языку.
Проверяет по критериям ФИПИ (22 балла), даёт рекомендации, отслеживает прогресс.

### Ключевые компоненты:
| Компонент | Описание |
|-----------|----------|
| 🌐 **Proxy Manager v6.0** | Двухфазная система: /models (бесплатно) → Telegram + Supabase → Xray |
| 🔑 **Key Manager** | Ротация Gemini ключей — при 429 PerDay переключается на следующий |
| 🤖 **AI Checker** | Gemini 2.5 Flash + демо-режим без ключей |
| 📝 **OCR** | Tesseract + OpenCV для рукописных сочинений |
| 📊 **Dashboard** | Графики, heatmap, достижения, прогресс |
| 🎓 **Trainer** | 10 шагов от проблемы до финального сочинения |
| ⏱️ **Exam** | Режим экзамена 3.5 часа с таймером |

---

## 🎯 ЗАПУСК В PYCHARM — ПОШАГОВАЯ ИНСТРУКЦИЯ

### Шаг 1: Открой проект
```
File → Open → выбери папку anti-sliv
```
PyCharm автоматически распознает Python проект.

### Шаг 2: Настрой Python Interpreter
```
File → Settings → Project: anti-sliv → Python Interpreter
→ Нажми ⚙️ (шестерёнка) → Add...
→ Virtualenv Environment
→ Location: anti-sliv/backend/venv
→ Base interpreter: Python 3.12
→ OK
```

### Шаг 3: Установи зависимости
Открой терминал в PyCharm (Alt+F12):
```bash
cd backend
pip install -r requirements.txt
```

### Шаг 4: Создай и заполни .env
Создай файл `backend/.env`:
```bash
# Скопируй пример
cp backend/.env.example backend/.env

# Открой и заполни
GEMINI_API_KEYS=AIzaSy...your_key_1...,AIzaSy...your_key_2...
APP_ENV=development
APP_SECRET_KEY=antisliv-local-dev-secret-key-change-in-production
CORS_ORIGINS=http://localhost:5173
DATABASE_URL=sqlite+aiosqlite:///data/antisliv.db
```

**Где взять Gemini API ключ:**
1. Перейди на https://aistudio.google.com/apikey
2. Войди через Google аккаунт
3. Нажми "Create API Key"
4. Скопируй ключ (начинается с `AIza...`)
5. Для нескольких ключей: вставь через запятую `GEMINI_API_KEYS=key1,key2,key3`

### Шаг 5: Настрой конфигурацию запуска
```
Run → Edit Configurations → + → Python
```

**Конфигурация 1: Полный запуск (рекомендуется)**
- Name: `Anti-Sliv Full`
- Script path: `anti-sliv/run.py`
- Working directory: `anti-sliv`
- Environment variables: `PYTHONPATH=anti-sliv/backend`
- Python interpreter: Project Default

**Конфигурация 2: Только Backend**
- Name: `Backend Only`
- Script path: `anti-sliv/backend/app/main.py`
- Working directory: `anti-sliv/backend`
- Environment variables: `PYTHONPATH=anti-sliv/backend`
- Parameters: `uvicorn app.main:app --reload --port 8000`

**Конфигурация 3: Frontend**
- Run → Edit Configurations → + → npm
- Name: `Frontend Dev`
- package.json: `anti-sliv/frontend/package.json`
- Command: `run`
- Scripts: `dev`

### Проверка прокси и Gemini ДО запуска

Если хочешь сначала убедиться, что маршрут до Gemini работает, запусти self-test:

```bash
python run.py --proxy-test
```

Если сервер находится вне РФ и Gemini доступен напрямую, launcher так и напишет, что прокси не нужен.
Если ты хочешь принудительно проверить именно прокси-маршрут, включи:

```bash
PROXY_FORCE=1 python run.py --proxy-test
```

Полезные переменные:

```bash
PROXY_FORCE=1                # всегда использовать/проверять прокси, даже если direct route работает
PROXY_MAX_NODES=6            # сколько нод из подписки пробовать при старте
PROXY_MONITOR_INTERVAL=300   # интервал перепроверки в секундах
PROXY_LOCAL_SOCKS_PORT=10808 # локальный SOCKS5 порт Xray
```

Логи:
- launcher: `logs/launcher_YYYY-MM-DD.log`
- backend: `backend/logs/app_YYYY-MM-DD.log`
- proxy/xray: `backend/logs/proxy_manager.log`

### Шаг 6: Запусти!

**Вариант A — Полный запуск (один клик):**
```bash
# В терминале PyCharm:
cd anti-sliv
python run.py
```
Это запустит ВСЁ по порядку:
1. 🔍 Проверит зависимости
2. 🌐 Proxy Manager (найдёт и активирует лучший прокси)
3. 🔑 Key Manager (инициализирует ротацию ключей)
4. 🚀 Backend на http://localhost:8000
5. 🎨 Frontend на http://localhost:5173

**Вариант B — Без прокси:**
```bash
python run.py --no-proxy
```

**Вариант C — Раздельный запуск:**
1. Запусти `Backend Only` конфигурацию
2. Запусти `Frontend Dev` конфигурацию

### Шаг 7: Открой в браузере
- 🌐 Frontend: http://localhost:5173
- 📡 Backend API: http://localhost:8000
- 📖 API Docs: http://localhost:8000/docs

---

## 🔄 Порядок запуска (что происходит внутри)

```
run.py
  ├── 1. Проверка зависимостей (Python + npm)
  ├── 2. Загрузка .env
  ├── 3. Proxy Manager v6.0
  │     ├── Скачивает Xray (если нет)
  │     ├── Парсит подписки (vless + ss)
  │     ├── Фаза 1: TCP Ping (отсев медленных)
  │     ├── Фаза 2: /models endpoint (бесплатно)
  │     ├── Фаза 3: Telegram + Supabase
  │     ├── Финал: Лучший прокси → Xray start
  │     └── Фон: Мониторинг каждые 5 мин
  ├── 4. Key Manager
  │     ├── Загружает ключи из .env
  │     ├── Инициализирует пул
  │     └── Стратегия ротации:
  │           429 PerDay → next key
  │           429 RPM → wait 60s → retry
  │           All exhausted → error message
  │           00:00 UTC → reset all
  ├── 5. Backend (FastAPI :8000)
  │     ├── SQLite база (авто создание)
  │     ├── API роуты (9 штук)
  │     └── Сервисы (AI, OCR, Diff, etc.)
  └── 6. Frontend (Vite :5173)
        ├── React 18 + TailwindCSS
        ├── Все страницы
        └── Framer Motion анимации
```

---

## 📁 Структура проекта

```
anti-sliv/
│
├── run.py                    # ГЛАВНЫЙ ФАЙЛ ЗАПУСКА
├── SETUP.md                  # Подробная документация
│
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI приложение
│   │   ├── config.py         # Настройки из .env
│   │   ├── api/v1/           # 9 роутеров
│   │   ├── services/         # 10 сервисов
│   │   ├── models/           # Pydantic модели
│   │   ├── db/               # SQLite + Redis
│   │   ├── proxy/            # Proxy Manager v6.0
│   │   └── utils/            # Валидаторы
│   ├── shared/
│   │   ├── prompts/          # AI промпты
│   │   └── rubrics/          # Критерии ФИПИ
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/       # UI библиотека
│   │   ├── pages/            # 7 страниц
│   │   ├── stores/           # Zustand
│   │   └── lib/              # Утилиты
│   ├── package.json
│   └── vite.config.js
│
├── docker-compose.yml
├── .gitignore
└── docs/                     # Документация
```

---

## 🔑 Как работает ротация ключей

```
.env: GEMINI_API_KEYS=key1,key2,key3,key4
                           ↓
              GeminiKeyManager (пул)
                           ↓
    Запрос → key1 → 429 PerDay? → mark exhausted → key2
                    ↓
              429 RPM? → wait 60s → retry key1
                    ↓
        Все exhausted? → RateLimitAllKeysError
                    ↓
        00:00 UTC (03:00 MSK) → reset all counters
```

### Стратегия:
- **429 PerDay** → помечает ключ `exhausted`, переключается на следующий
- **429 RPM** → ждёт 60 секунд, повторяет тот же ключ (до 3 раз)
- **Все ключи исчерпаны** → ошибка: "Попробуй после 03:00 MSK"
- **Сброс** → 00:00 UTC (03:00 MSK) каждый день
- **Thread-safe** → asyncio.Lock для всех мутаций
- **Демо-режим** → без ключей возвращает тестовые данные

---

## 🌐 Как работает Proxy Manager v6.0

```
Подписки (vless + ss) → Парсинг → N прокси
                              ↓
              Фаза 1: TCP Ping (быстрый отсев)
                              ↓
           Фаза 2: БЕСПЛАТНЫЙ /models endpoint
                   (НЕ тратит токены Gemini!)
                              ↓
              Фаза 3: Telegram + Supabase DB
                      (через каждый прокси)
                              ↓
                   Финал: Один реальный
                   Gemini запрос для победителя
                              ↓
                Лучший прокси → Xray start → os.environ
                              ↓
                Фон: мониторинг каждые 5 минут
```

---

## 🧪 Тестирование API

```bash
# Health check
curl http://localhost:8000/health

# Проверка эссе (демо)
curl -X POST http://localhost:8000/api/v1/essay/check \
  -H "Content-Type: application/json" \
  -d '{"text": "Тестовое сочинение на 100+ символов для проверки работы API системы.", "subject": "russian"}'

# Регистрация
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@test.ru", "password": "test123", "name": "Тест"}'

# Банк аргументов
curl http://localhost:8000/api/v1/arguments/all

# Генератор тем
curl "http://localhost:8000/api/v1/topics/generate?count=3"
```

---

## ❓ FAQ

**Q: Ошибка "No Gemini keys found"**  
A: Нормально для демо-режима. AI-проверка вернёт демо-результаты. Добавь ключ в `.env`.

**Q: Ошибка подключения к Redis**  
A: Redis опционален. Без него кэширование не работает, но всё остальное функционирует.

**Q: Где хранится база данных?**  
A: `backend/data/antisliv.db` — создаётся автоматически.

**Q: Как сбросить базу данных?**  
A: Удали `backend/data/antisliv.db` и перезапусти backend.

**Q: Прокси не работает**  
A: Запусти с `python run.py --no-proxy`. Xray может не установиться на некоторых системах.

**Q: Фронтенд не запускается**  
A: `cd frontend && npm install && npm run dev`

---

## 📊 Что реализовано (100%)

| Компонент | Статус |
|-----------|--------|
| Launcher (run.py) | ✅ Полный запуск по порядку |
| Proxy Manager v6.0 | ✅ Двухфазная система |
| Key Manager | ✅ Ротация, daily reset |
| Backend API | ✅ 9 роутеров |
| SQLite Database | ✅ 9 таблиц |
| AI Essay Check | ✅ Gemini + демо |
| OCR Service | ✅ Tesseract + OpenCV |
| Anti-Cheat | ✅ Шаблоны + AI-детекция |
| Diff Service | ✅ Сравнение версий |
| Achievement System | ✅ 14 достижений |
| Argument Bank | ✅ 15+ аргументов |
| Topic Generator | ✅ Реалистичные темы |
| Trainer | ✅ 10 шагов |
| Exam Mode | ✅ Таймер + автосохранение |
| Frontend UI | ✅ Все страницы |
| Design System | ✅ Dark-first, CSS variables |
| Animations | ✅ Framer Motion |
| Docker | ✅ docker-compose.yml |
| Документация | ✅ Полная инструкция |

---

*Создано с ❤️ для подготовки к ЕГЭ 2026*
