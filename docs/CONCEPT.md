# ANTI-SLIV — Master Concept

> **Version**: 5.0 — Premium Redesign
> **Date**: 11.06.2026
> **Stack**: Python 3.12 + FastAPI, React + Vite, Gemini 2.5 Flash, Supabase, Redis, Proxy Manager v6.0

---

## 1. PROJECT VISION

Anti-Sliv is a premium AI essay checking platform for the Russian Unified State Exam (EGE). It does not just grade — it teaches students how to write better, tracks their progress, and prepares them for maximum scores.

**Tagline**: «Проверь сочинение. Сдай на максимум.»

**Positioning**: The Linear/Vercel of educational tools — dark-first, precise, premium, no fluff.

---

## 2. WHAT MAKES IT DIFFERENT

### Competitors check. We teach.

| Feature | Competitors | Anti-Sliv |
|---------|------------|-----------|
| Scoring | Generic feedback | Per-criterion with quotes from text |
| Learning | None | Step-by-step trainer |
| Progress | No tracking | Charts, heatmaps, streaks |
| Motivation | None | XP, levels, achievements |
| Improvement | One-off check | Diff mode — compare versions |
| Exam prep | None | Timed exam simulation |
| Support | None | AI tutor chat (Socratic method) |
| Design | Template (Tilda/Wix) | Premium dark-first SaaS |
| Handwritten | Some OCR | Full OCR pipeline + confidence |
| Anti-cheat | None | Template + AI detection |

---

## 3. DESIGN SYSTEM

### Philosophy: Premium Dark SaaS 2026

- **Dark-first**: 80%+ of users prefer dark mode
- **One accent**: Electric violet (#7C3AED) — carried through everything
- **No emoji**: Use Lucide icons (outline, 1.5px stroke)
- **No stock art**: Abstract geometry, real product screenshots
- **Surface hierarchy via lightness**: Not shadows
- **No pure black**: Near-blacks only (#0A0A0F, #12121A, #1A1A25)
- ** restrained motion**: Every animation has purpose

### Color Tokens

```
Dark Mode (Primary):
  bg-base:       #0A0A0F
  bg-elevated:   #12121A
  bg-floating:   #1A1A25
  bg-active:     #22222E
  text-primary:  #FAFAFA
  text-secondary:#A1A1AA
  text-tertiary: #71717A
  border:        #1E1E2A
  accent:        #8B5CF6 (violet)
  success:       #10B981 (emerald)
  warning:       #F59E0B (amber)
  error:         #EF4444 (red)

Light Mode (Secondary):
  bg-base:       #FFFFFF
  bg-elevated:   #F8F9FA
  text-primary:  #0A0A0A
  text-secondary:#525252
  accent:        #7C3AED (violet)
```

### Typography

```
Font: Inter (headings + body), JetBrains Mono (data/scores)
Display: 64px/800/-0.03em  (hero H1 only)
H1: 40px/700/-0.025em      (page titles)
H2: 28px/600/-0.02em       (section titles)
H3: 20px/600/-0.01em       (card titles)
Body: 15px/400/1.65         (main text)
Small: 13px/400/1.5         (metadata)
Mono: 13px/500/1.5          (scores, data)
```

### Key Components

- **Cards**: bg-elevated, border border-default, radius 12px, hover -> border-strong + translateY(-2px)
- **Buttons**: Primary = accent gradient, Secondary = bordered, Ghost = text only
- **Badges**: Mono font, uppercase, 12px, colored bg with 10% opacity
- **Inputs**: bg-base, border default, focus -> accent border + ring
- **Tables**: Header = uppercase 12px tertiary, rows = hover bg-elevated
- **Progress bars**: 6px height, bg-active track, accent fill
- **Modals**: bg-floating, backdrop blur, radius 16px, slide-up animation

### Animation Principles

- Duration: 150-400ms
- Easing: cubic-bezier(0.4, 0, 0.2, 1)
- Only transform + opacity (GPU)
- Stagger: 60ms delay between items
- Respect prefers-reduced-motion

---

## 4. SITE PAGES

### 4.1 Landing Page

```
[Header] Logo | Features | Pricing | FAQ | [Log In] [Start Free]

[Hero Section — dark gradient background]
  H1: Проверь сочинение. Сдай на максимум.
  Sub: AI-анализ по критериям ФИПИ. Точный разбор, персональные
       рекомендации, отслеживание прогресса.
  [Primary Button: Начать проверку] [Ghost: Как это работает]
  [Stats row: 50 000 checks | 92% accuracy | 15 000 students | +4.2 avg growth]

[How It Works — 3 columns]
  01  Загрузи текст          02  Получи разбор          03  Работай над ошибками
  [Upload icon]              [FileText icon]            [RotateCcw icon]
  Вставь сочинение           AI оценит по каждому       Увидишь конкретные
  или загрузи фото           критерию ФИПИ              ошибки и как их
  рукописной работы                                     исправить

[Features — Bento Grid, 6 cells]
  [Large 2x2] Проверка по критериям ФИПИ
    Все 10 критерий задания 27. Цитаты из текста,
    пояснения, рекомендации.
  [Medium 2x1] Отслеживание прогресса
    Графики роста, тепловая карта ошибок, прогноз балла ЕГЭ
  [Medium 2x1] Работа над ошибками
    Загрузи исправленную версию — увидишь diff и рост баллов
  [Small 1x1] OCR рукописного
    Фотографируй — система распознает и проверит
  [Small 1x1] Режим экзамена
    Таймер 3.5 часа, реалистичные условия подготовки
  [Small 1x1] AI-репетитор
    Задай вопрос — получи ответ по своему сочинению
  [Small 1x1] Анти-слив
    Проверка на шаблоны и AI-генерацию текста

[Accuracy Section]
  H2: 92% совпадение с экспертами ФИПИ
  Chart: Side-by-side comparison bars (our scores vs human expert scores)
  Quote: Certified examiner testimonial

[Pricing Section — 3 cards]
  [Free]        [Pro — highlighted]    [Tutor]
  0 rub/mo      199 rub/mo             499 rub/mo
  3 checks/mo   50 checks/mo           Unlimited
  Russian only  All subjects           All subjects
  Basic analytics Full analytics       Group analytics
                  AI chat (50/day)     Unlimited AI chat
                  OCR                  Student panel
                  Diff mode            Custom rubrics
                  Exam mode            PDF reports
  [Start Free]  [Upgrade to Pro]       [Upgrade to Tutor]

[CTA Section]
  H2: Начни готовиться прямо сейчас
  Sub: Первая проверка бесплатно. Без регистрации.
  [Primary Button: Проверить сочинение]

[Footer]
  About | Criteria | FAQ | Contact | Privacy
  Telegram | VK
  2026 Anti-Sliv
```

### 4.2 Checker Page

```
[Navbar] Logo | Checker | Trainer | Dashboard | [Bell icon] [User avatar]

[Two-panel layout]

Left Panel — Input (60% width):
  Subject: [Russian Language v]
  Type: [Essay, Task 27 v]
  ┌──────────────────────────────────────┐
  │                                      │
  │  Вставь текст сочинения здесь...     │
  │                                      │
  │                                      │
  │                                      │
  └──────────────────────────────────────┘
  Characters: 1,247 | Words: 184

  [Upload icon] Photo  [Copy icon] Paste  [Download icon] File
  [Search icon] Check Essay (primary, disabled if empty)

Right Panel — Result (40% width, slides in after check):
  ┌──────────────────────────┐
  │  Score: 18 / 22          │
  │  ████████░░░░░░  82%     │
  │                          │
  │  Criteria:               │
  │  K1 Problem              │  1/1  [check icon green]
  │  K2 Commentary           │  3/3  [check icon green]
  │  K3 Author position      │  1/1  [check icon green]
  │  K4 Justification        │  0/2  [x icon red]
  │  K5 Coherence            │  2/2  [check icon green]
  │  K6 Speech               │  1/1  [check icon green]
  │  K7 Spelling             │  3/3  [check icon green]
  │  K8 Punctuation          │  2/3  [alert icon amber]
  │  K9 Grammar              │  3/3  [check icon green]
  │  K10 Speech norms        │  2/3  [alert icon amber]
  │                          │
  │  Recommendations:        │
  │  1. Add argument from lit│
  │  2. Check commas (3 err) │
  │  3. Fix speech norms     │
  │                          │
  │  [MessageSquare] Ask AI  │
  │  [RotateCcw] Check fix   │
  │  [Download] Save PDF     │
  └──────────────────────────┘
```

### 4.3 Dashboard Page

```
[Navbar]

Welcome back, [Name]  [Settings icon] [Moon/Sun icon]

[Stats Row — 4 cards]
  [Total Checks: 23]  [Avg Score: 18.5/22]  [Streak: 12 days]  [XP: 2,450]

[Progress Chart — line graph]
  X-axis: dates (last 8 weeks)
  Y-axis: scores (12-22)
  Line: upward trend
  Dots: each check point

[Error Heatmap]
  Rows: Week 1, Week 2, Week 3...
  Cols: K1, K2, K3, K4, K5, K6, K7, K8, K9, K10
  Cells: green (max), amber (partial), red (zero)
  Shows: visual pattern of which criteria improve over time

[Achievements Grid — 6 cards]
  [Trophy icon] First Check — unlocked
  [Trophy icon] 5 Checks — unlocked
  [Trophy icon] 10 Checks — in progress (7/10)
  [Trophy icon] Score 20+ — unlocked
  [Trophy icon] Streak 7 — locked
  [Trophy icon] Expert — locked

[Personal Plan]
  1. [BookOpen icon] Read "Argumentation" section (5 min)
  2. [Pencil icon] Write essay with 2+ arguments
  3. [RotateCcw icon] Fix K4 errors

[Recent Work Table]
  #  | Date  | Subject | Score | Trend
  23 | 10.06 | Russian | 20/22 | [TrendingUp green] +2
  22 | 08.06 | Russian | 18/22 | [TrendingUp green] +1
  21 | 05.06 | Literature|17/22| [Minus grey] 0
```

### 4.4 Results Detail Page

```
[Back arrow] Check Result #23

[Score Header — large animated number]
  18 / 22
  [ProgressBar: 82% filled]
  Last check: 17/22 [TrendingUp +1]

[Criteria Table — expandable rows]
  K1 Problem Formulation — 1/1 [check green]
    Comment: Problem is clearly and accurately formulated.
  K2 Commentary — 3/3 [check green]
    Comment: Two example-illustrations provided, explained, and connected.
  K3 Author Position — 1/1 [check green]
    Comment: Author's position identified, agreement stated clearly.
  K4 Own Position Justification — 0/2 [x red]
    Comment: Position stated but not supported with argument.
    Quote from text: "...фрагмент..."
    Suggestion: Add argument from literature. Example: Crime and Punishment...
  K8 Punctuation — 2/3 [alert amber]
    Comment: 2 punctuation errors found.
    Errors:
      - Missing comma before "что" in sentence 3
      - Extra comma in sentence 7

[Text with Error Highlighting]
  Problem of the text lies in the fact that many people
  don't think about [highlighted red: consequences of their actions].
  This is especially important [highlighted amber: in modern world],
  where [highlighted green: technologies develop] at incredible speed.

  Click on highlight -> tooltip with explanation

[Top 3 Recommendations]
  1. Add argument from literature (will raise K4 from 0 to 2 points)
  2. Check commas in complex sentences (3 errors found)
  3. Fix speech norms in paragraphs 2 and 5

[Actions]
  [RotateCcw] Check revised version
  [MessageSquare] Ask AI tutor
  [Download] Save as PDF
  [Share2] Share results
```

### 4.5 Trainer Page

```
Trainer — Essay Writing

Progress: ████░░░░░░  4/10 steps completed (+150 XP)

Step 1: [CheckCircle2 green] Problem Formulation
Step 2: [CheckCircle2 green] Commentary with Examples
Step 3: [CheckCircle2 green] Author's Position
Step 4: [Circle dot] Your Position and Arguments
  ┌──────────────────────────────────────┐
  │ THEORY                               │
  │                                      │
  │ Your position must be clearly stated │
  │ and supported with at least one      │
  │ argument from literature, history,   │
  │ or science.                          │
  │                                      │
  │ EXERCISE                             │
  │                                      │
  │ Text: "...problem text..."           │
  │ State your position and provide      │
  │ one argument:                        │
  │ ┌──────────────────────────────────┐ │
  │ │ Type your answer...              │ │
  │ └──────────────────────────────────┘ │
  │                                      │
  │ [CheckCircle2] Check Answer          │
  │ [Lightbulb] Hint                     │
  └──────────────────────────────────────┘

Step 5: [Lock] Logical Coherence
Step 6: [Lock] Speech Accuracy
Step 7: [Lock] Orthography
Step 8: [Lock] Punctuation
Step 9: [Lock] Grammar
Step 10: [Lock] Full Essay Practice
```

---

## 5. FEATURE SPECIFICATIONS

### 5.1 Essay Checking Engine
- Validates input (min 100 chars, max 5000)
- Checks Redis cache (hash of text)
- Sends to Gemini 2.5 Flash with structured prompt
- Validates JSON response with Pydantic
- Retries up to 3 times on failure
- Saves to Supabase, caches in Redis
- Updates user stats (streak, XP, achievements)
- Returns EssayResult model

### 5.2 Key Rotation System
- Pool of keys from GEMINI_API_KEYS env (comma-separated)
- On 429 PerDay: mark exhausted, switch to next
- On 429 RPM: wait 60s, retry same key
- All exhausted: raise RateLimitAllKeysError
- Daily reset at 00:00 UTC (03:00 MSK)
- Thread-safe with asyncio.Lock

### 5.3 Achievement System
- Unlock based on user actions (checks, streaks, scores)
- XP rewards per achievement
- Level calculation: floor(1 + sqrt(xp / 100))
- Visual: trophy icon + name + description

### 5.4 Streak System
- Increments on new day with activity
- Resets after 1 missed day
- Visual: flame icon + count
- Freeze tokens (Pro feature)

### 5.5 Anti-Cheat Detection
- Template matching against known essays
- AI-generated text pattern analysis
- Copy-paste detection
- Warning output (never auto-reject)

### 5.6 Exam Mode
- 3.5 hour timer
- Fullscreen mode
- No AI help during exam
- Auto-save every 30 seconds
- Results after submission

### 5.7 AI Tutor Chat
- Socratic method (questions, not answers)
- Context-aware (knows the essay being discussed)
- Rate limited per tier
- Persistent session history

### 5.8 OCR
- Photo upload -> preprocessing -> Tesseract -> validation
- Confidence scoring per region
- Low-confidence regions highlighted for manual review

### 5.9 Diff Mode
- Original vs revised side-by-side
- Red/green/yellow highlighting
- Per-criterion score comparison
- "Fixed X of Y errors" summary

---

## 6. TECHNICAL STACK

```
Frontend:
  React 18 + Vite
  TailwindCSS (utility-first)
  Framer Motion (animations)
  Zustand (state management)
  React Router (navigation)
  Lucide React (icons)
  Recharts (charts/graphs)
  date-fns (date formatting)

Backend:
  Python 3.12
  FastAPI (async API)
  Pydantic v2 (validation)
  google-genai (Gemini SDK)
  loguru (logging)
  pydantic-settings (config)

Database:
  Supabase (PostgreSQL + Auth + Storage)
  Redis (caching + sessions + rate limiting)

Proxy:
  Proxy Manager v6.0 (Xray-core, automatic rotation)

Deployment:
  Frontend: Vercel
  Backend: Railway or Render
  Database: Supabase Cloud
  Cache: Redis Cloud
```

---

## 7. RULES

1. NO emoji in UI — use Lucide icons
2. Dark mode is primary, light is secondary
3. No pure black — use near-blacks
4. One accent color (violet) throughout
5. Every animation has purpose
6. Python 3.12 with type hints
7. FastAPI async for all endpoints
8. Pydantic v2 for all data models
9. Key rotation is mandatory
10. User-facing errors in Russian, logs in English
11. Prompts in shared/prompts/, never hardcoded
12. Rubrics in shared/rubrics/, never hardcoded
13. All components accessible (ARIA, focus, reduced-motion)
14. Mobile-first responsive design
15. Tests required for all services

---

## 8. ROADMAP

| Phase | Duration | Deliverables |
|-------|----------|-------------|
| 1. Foundation | 2 weeks | Project setup, design system, auth, routing |
| 2. Core Checking | 2 weeks | Checker page, Gemini + key rotation, Proxy Manager |
| 3. Dashboard | 2 weeks | Personal dashboard, charts, heatmap, streak, achievements |
| 4. Learning | 2 weeks | Trainer, diff mode, argument bank, topic generator |
| 5. Advanced | 2 weeks | AI tutor chat, exam mode, OCR, anti-cheat |
| 6. Polish | 2 weeks | Dark/light toggle, mobile, animations, SEO, deploy |

Total: ~12 weeks to full product

---

*This document is the single source of truth. Any AI working on this project must read and follow every rule.*
