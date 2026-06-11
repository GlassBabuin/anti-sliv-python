# ANTI-SLIV

> Premium AI essay checking platform for the Russian Unified State Exam (EGE).
> Dark-first. Precision-engineered. No fluff.

---

## 🚀 QUICK START

### Prerequisites

- **Python 3.10+**
- **Node.js 18+** (npm)
- **Gemini API key** (for AI checking)

### 1. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

### 2. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Development mode
npm run dev

# Production build
npm run build
```

### 3. Run the project

```bash
# Terminal 1: Backend (from project root)
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Terminal 2: Frontend (from project root)
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 📁 PROJECT STRUCTURE

```
anti-sliv-python/
├── backend/                  # FastAPI backend
│   ├── app/
│   │   ├── main.py          # FastAPI app, CORS, routes
│   │   ├── config.py        # Settings (env vars)
│   │   ├── models/          # Pydantic models
│   │   ├── api/v1/          # API endpoints
│   │   │   ├── essay.py     # Essay checking + OCR
│   │   │   ├── chat.py      # AI tutor chat
│   │   │   ├── exam.py      # Exam mode
│   │   │   ├── auth.py      # Authentication
│   │   │   └── ...
│   │   ├── services/
│   │   │   ├── gemini_service.py  # AI checking (key rotation)
│   │   │   ├── ocr_service.py     # Handwriting OCR
│   │   │   ├── key_manager.py     # API key pool management
│   │   │   └── ...
│   │   └── db/
│   │       ├── database.py  # SQLAlchemy models
│   │       └── redis.py     # Redis cache
│   └── requirements.txt
│
├── frontend/                 # React + Vite frontend
│   ├── src/
│   │   ├── main.jsx         # Entry point (with ErrorBoundary)
│   │   ├── App.jsx          # Routes
│   │   ├── pages/           # Page components
│   │   │   ├── HomePage.jsx
│   │   │   ├── CheckerPage.jsx   # Essay checker
│   │   │   ├── CasinoPage.jsx    # Casino mini-games
│   │   │   ├── ExamPage.jsx      # Exam mode with difficulty levels & topic bank
│   │   │   ├── ProfilePage.jsx   # User profile with editing & stats
│   │   │   ├── SupportPage.jsx   # Project support & donations
│   │   │   └── ...
│   │   ├── components/
│   │   │   ├── casino/      # 6 casino games
│   │   │   ├── layout/      # Navbar, Footer
│   │   │   ├── ui/          # Reusable UI components
│   │   │   └── ErrorBoundary.jsx  # Crash protection
│   │   ├── stores/          # Zustand state management
│   │   │   ├── checkerStore.js
│   │   │   ├── examStore.js
│   │   │   ├── casinoStore.js
│   │   │   ├── progressStore.js  # Persisted user progress
│   │   │   └── uiStore.js
│   │   └── index.css        # CSS variables, animations
│   ├── tailwind.config.js
│   └── package.json
│
└── shared/
    ├── prompts/             # AI prompt templates
    └── rubrics/             # Scoring rubrics by subject
```

---

## 🎯 CORE FEATURES

### Essay Checker
- Upload text or photo of handwritten work
- AI checks against FIPI criteria for 5 subjects
- Detailed breakdown: scores, quotes, suggestions, errors
- Score reveal overlay with GOOD/BAD images

### Exam Mode
- Topic bank with 3 difficulty levels (easy/medium/hard)
- 4 subjects: Russian, Literature, Social Studies, History
- Configurable duration (1h / 2h / 3.5h)
- AI + local scoring with detailed criteria breakdown
- Auto-save drafts, pause/resume
- Background processing — navigate away freely
- Results saved to progress store

### Profile Page
- Editable profile: name, email, school, city, bio
- Exam date countdown
- Target score tracking with progress bar
- Achievement showcase
- Casino statistics
- Quick access links

### AI Tutor Chat
- Socratic method — guides, doesn't give answers
- All subjects supported
- Persists across navigation

### Casino (E-баллы)
- 6 games: Slots, Roulette, Blackjack, Dice, Crash, Mines
- Шуточная virtual currency, no real value
- Casino suggestions appear during all AI wait states

### Support Page
- Progress bar for project funding (200₽ goal)
- Phone transfer: +79272158841 (Ozon Bank)
- Animated coffee cup, visual bank card
- FAQ section, supporters feed

### OCR
- Photo recognition for handwritten text (up to 3 pages)
- Auto-fills checker with recognized text

---

## 🔧 KEY LIBRARIES & DEPENDENCIES

| Component | Technology |
|-----------|-----------|
| Backend | FastAPI, SQLAlchemy, Pydantic v2 |
| AI | Google Gemini (key rotation) |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Cache | Redis (optional) |
| Frontend | React 18, Vite 5, Tailwind CSS |
| Animations | Framer Motion |
| State | Zustand (with persist) |
| Icons | Lucide React |

---

## 🛡️ ERROR HANDLING

The project includes comprehensive crash protection:

- **Global ErrorBoundary** — prevents white screen of death
- **Backend global exception handler** — never returns 500 HTML
- **Gemini key rotation** — automatic failover when keys are exhausted
- **JSON repair** — handles truncated Gemini responses
- **Null sanitization** — all Pydantic models have safe defaults
- **Store normalizers** — frontend normalizes API responses with safe defaults
- **Fallback modes** — exam and checker work offline with demo data
- **Unhandled rejection handler** — catches async errors globally

---

## ⚠️ PROJECT LIMITATIONS

1. **AI может дать неправильный ответ** — Gemini is probabilistic
2. **Оценка может быть примерной** — scores are approximate
3. **API может не работать** — depends on Gemini availability
4. **Результат зависит от качества ввода** — better text = better check
5. **Проект не заменяет учителя или эксперта** — not a substitute for human review
6. **OCR может ошибаться** — handwriting recognition is imperfect
7. **Казино — только развлечение** — E-баллы не имеют реальной ценности
8. **Поддержка добровольна** — перевод средств не обязателен и не влияет на доступ

---

## 📝 ENVIRONMENT VARIABLES

```env
# Required
GEMINI_API_KEY=your_gemini_key_here
# Or multiple keys for rotation:
GEMINI_API_KEYS=key1,key2,key3

# Optional
APP_ENV=development
CORS_ORIGINS=http://localhost:5173
REDIS_URL=redis://localhost:6379
DATABASE_URL=sqlite+aiosqlite:///./app.db
```

---

## 🏗️ BUILD FOR PRODUCTION

```bash
cd frontend
npm run build
# Built files in frontend/dist/
# Serve with: python -m http.server 8080 --directory dist
# Or use the FastAPI backend to serve static files
```
