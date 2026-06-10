# ANTI-SLIV

> Premium AI essay checking platform for the Russian Unified State Exam (EGE).
> Dark-first. Precision-engineered. No fluff.

---

## QUICK START

```bash
# 1. Clone and setup
git clone <repo>
cd anti-sliv

# 2. Backend
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env  # Fill in your API keys
uvicorn app.main:app --reload

# 3. Frontend
cd ../frontend
npm install
npm run dev

# Optional: verify Gemini route / proxy before full launch
python run.py --proxy-test
# Force proxy route check even if direct access works
PROXY_FORCE=1 python run.py --proxy-test

# Open http://localhost:5173
```

---

## DOCUMENTATION

All project knowledge lives in `docs/`. Read these before writing code.

| Document | Purpose |
|----------|---------|
| [`docs/CONCEPT.md`](docs/CONCEPT.md) | **Master concept** — vision, features, architecture, roadmap |
| [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) | **Design reference** — colors, typography, components, animations, icons |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | **Technical architecture** — backend code, database, API, deployment |
| [`docs/RULES.md`](docs/RULES.md) | **Mandatory rules** — every rule that must be followed |

**Shared resources:**

| Path | Purpose |
|------|---------|
| [`shared/prompts/prompts.md`](shared/prompts/prompts.md) | AI prompts (checking, feedback, tutor, topics) |
| [`shared/rubrics/russian_ege_27.json`](shared/rubrics/russian_ege_27.json) | FIPI criteria for Russian language essay |

---

## PROJECT STRUCTURE

```
anti-sliv/
├── docs/
│   ├── CONCEPT.md              # Master concept (50+ sections)
│   ├── DESIGN_SYSTEM.md        # Complete design system
│   ├── ARCHITECTURE.md         # Technical architecture + code
│   └── RULES.md                # Mandatory rules for all contributors
│
├── backend/
│   ├── app/
│   │   ├── main.py             # FastAPI entry point
│   │   ├── config.py           # pydantic-settings configuration
│   │   ├── api/v1/             # API route handlers
│   │   ├── services/           # Business logic (Gemini, OCR, etc.)
│   │   ├── models/             # Pydantic data models
│   │   ├── db/                 # Supabase + Redis clients
│   │   ├── proxy/              # Proxy Manager v6.0 integration
│   │   └── utils/              # Validators, helpers
│   ├── shared/
│   │   ├── rubrics/            # FIPI criteria JSON files
│   │   ├── prompts/            # AI prompt templates
│   │   └── schemas/            # JSON schemas
│   ├── tests/                  # Unit and integration tests
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Page components
│   │   ├── hooks/              # Custom React hooks
│   │   ├── stores/             # Zustand state stores
│   │   ├── lib/                # API client, utilities
│   │   └── animations/         # Framer Motion variants
│   ├── package.json
│   └── vite.config.js
│
└── shared/
    ├── rubrics/                # FIPI criteria (JSON)
    ├── prompts/                # AI prompts (text)
    ├── schemas/                # JSON schemas
    └── assets/                 # SVG icons, illustrations
```

---

## TECH STACK

| Layer | Technology |
|-------|-----------|
| **Language** | Python 3.12 |
| **Backend** | FastAPI (async) |
| **Frontend** | React 18 + Vite |
| **Styling** | TailwindCSS |
| **Animations** | Framer Motion |
| **State** | Zustand |
| **Icons** | Lucide React |
| **Charts** | Recharts |
| **AI** | Google Gemini 2.5 Flash |
| **Database** | Supabase (PostgreSQL) |
| **Cache** | Redis |
| **Auth** | Supabase Auth (JWT) |
| **Validation** | Pydantic v2 |
| **Proxy** | Proxy Manager v6.0 (Xray-core) |
| **Key Rotation** | Custom GeminiKeyManager |
| **OCR** | Tesseract.js |
| **Logging** | loguru |

---

## KEY FEATURES

### Core
- AI essay checking against FIPI criteria (22 points max)
- Per-criterion scoring with quotes from text
- Detailed error identification and correction suggestions
- Handwritten text recognition (OCR)
- Version comparison (diff mode)

### Learning
- Step-by-step essay writing trainer
- AI tutor chat (Socratic method)
- Argument bank (100+ literary works)
- Topic generator (adaptive difficulty)
- Exam mode (3.5h timer, realistic conditions)

### Motivation
- XP system and level progression
- Streak tracking (daily activity)
- 15+ achievements
- Anonymous leaderboard
- Progress visualization (charts, heatmaps)

### For Tutors
- Student management panel
- Group analytics
- Custom rubrics
- Feedback override and comments
- PDF report generation

### Anti-Cheat
- Template detection (known essays database)
- AI-generated text analysis
- Copy-paste detection
- Risk scoring (never auto-reject)

---

## DESIGN PRINCIPLES

1. **Dark-first** — 80%+ of users prefer dark mode
2. **One accent** — Electric violet, used consistently
3. **No emoji** — Use Lucide icons instead
4. **No stock art** — Abstract geometry, real product visuals
5. **Surface hierarchy** — Via lightness, not shadows
6. **Purposeful motion** — Every animation communicates state
7. **Accessible** — WCAG AA, keyboard nav, screen readers
8. **Mobile-first** — Responsive at all breakpoints

---

## API KEY ROTATION

The system supports multiple Gemini API keys with automatic rotation:

```bash
# .env file
GEMINI_API_KEYS=key1,key2,key3,key4
```

Strategy:
- On 429 PerDay: mark key exhausted, switch to next
- On 429 RPM: wait 60s, retry same key
- All exhausted: clear error message to user
- Daily reset: 00:00 UTC (03:00 MSK)
- Thread-safe: asyncio.Lock for all mutations

---

## ENVIRONMENT VARIABLES

```bash
# Required
GEMINI_API_KEYS=key1,key2,...
SUPABASE_URL=https://...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_KEY=...
REDIS_URL=redis://...

# Optional
APP_ENV=development
APP_SECRET_KEY=...
CORS_ORIGINS=http://localhost:5173
PROXY_SUBSCRIPTION_VLESS=...
PROXY_SUBSCRIPTION_SS=...
```

---

## RULES

Before writing any code, read [`docs/RULES.md`](docs/RULES.md).

Summary:
1. No emoji in UI
2. Dark mode is primary
3. Use CSS variables, never hardcoded colors
4. Use defined type scale only
5. Every animation has purpose
6. Python 3.12 with type hints
7. FastAPI async for all endpoints
8. Pydantic v2 for all data models
9. Key rotation is mandatory
10. Prompts and rubrics in shared/, never hardcoded

---

## LICENSE

MIT
