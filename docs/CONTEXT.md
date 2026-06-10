# ANTI-SLIV — Project Context & Design System

> **Version**: 4.0 — Premium Redesign
> **Date**: 11.06.2026
> **Language**: Python 3.12 (primary), React + Vite (frontend)
> **AI**: Gemini 2.5 Flash with key rotation
> **Proxy**: Proxy Manager v6.0

---

## HOW TO READ THIS DOCUMENT

This is the single source of truth for any AI or developer working on this project. Read it fully before writing code. Every design decision, every architecture choice, every rule is documented here.

**If something is not specified here — ask before implementing.**

---

## 1. PROJECT IDENTITY

### 1.1 Name
**АНТИСЛИВ** (Anti-Sliv) — "Don't lose points on the exam"

### 1.2 Tagline
«Проверь сочинение. Найди ошибки. Сдай на максимум.»

### 1.3 Positioning
Premium AI-powered essay checking platform for Russian Unified State Exam (EGE). Not a toy. Not a template. A serious tool that looks and feels like Linear, Vercel, or Raycast — but for education.

### 1.4 Core Value
Students check essays against official FIPI criteria, get detailed breakdowns, fix mistakes, and track progress over time. The goal is maximum exam score, not just feedback.

---

## 2. DESIGN PHILOSOPHY — PREMIUM SAAS 2026

### 2.1 What We Are NOT
- No emoji anywhere in the UI (they look cheap)
- No stock illustrations
- No generic AI-generated visuals
- No "playful" or "childish" design (target audience is 16-18, not 8)
- No bright saturated gradients everywhere
- No excessive animations that slow things down
- No "educational platform" cliches (books, graduation caps, lightbulbs)

### 2.2 What We ARE
- Dark-first design (80%+ of our audience prefers dark mode in 2026)
- One signature accent color, carried through everything
- Near-black backgrounds with surface hierarchy via lightness, not shadows
- Real icons from Lucide (outline, 1.5px stroke)
- Clean typography with variable fonts
- Subtle micro-interactions that communicate system status
- Bento grid layouts for feature showcases
- Restraint and precision — every pixel has a reason

### 2.3 Reference Products
| Product | What We Learn |
|---------|---------------|
| **Linear** | Dark atmosphere, single accent (violet), discipline in spacing |
| **Vercel** | Shader gradients used sparingly, terminal-style sections, monochrome system |
| **Raycast** | Warm charcoal, orange accent, command-driven UX |
| **Ramp** | Strict bento grid rules, premium fintech aesthetic |
| **Arc Browser** | Layered glass, depth through opacity not shadow |
| **Notion** | Clean typography, whitespace, no visual noise |
| **Apple** | Precision border-radius, physical depth, quality materials |

---

## 3. COLOR SYSTEM

### 3.1 Light Mode (Secondary)

```css
:root {
  /* === BASE === */
  --bg-base:       #FFFFFF;
  --bg-elevated:   #F8F9FA;
  --bg-floating:   #FFFFFF;

  /* === TEXT === */
  --text-primary:    #0A0A0A;
  --text-secondary:  #525252;
  --text-tertiary:   #737373;
  --text-inverse:    #FFFFFF;

  /* === BORDER === */
  --border-default: #E5E5E5;
  --border-strong:  #CCCCCC;

  /* === ACCENT (Signature) === */
  --accent:         #7C3AED;   /* Electric violet */
  --accent-hover:   #6D28D9;
  --accent-active:  #5B21B6;
  --accent-subtle:  rgba(124, 58, 237, 0.08);
  --accent-glow:    rgba(124, 58, 237, 0.4);

  /* === SEMANTIC === */
  --success: #059669;   /* Emerald — not bright green */
  --warning: #D97706;   /* Amber — not neon yellow */
  --error:   #DC2626;   /* Red — not pink-red */
  --info:    #2563EB;   /* Blue — not sky blue */

  /* === SCORE COLORS === */
  --score-perfect:  #059669;
  --score-good:     #0D9488;
  --score-warning:  #D97706;
  --score-bad:      #DC2626;
}
```

### 3.2 Dark Mode (Primary)

```css
:root[data-theme="dark"] {
  /* === SURFACE HIERARCHY (elevation = lighter, NOT shadow) === */
  --bg-base:       #0A0A0F;   /* Deepest — main background */
  --bg-elevated:   #12121A;   /* Cards, panels, sidebars */
  --bg-floating:   #1A1A25;   /* Modals, dropdowns, tooltips */
  --bg-active:     #22222E;   /* Hover states, active items */

  /* === TEXT === */
  --text-primary:    #FAFAFA;
  --text-secondary:  #A1A1AA;
  --text-tertiary:   #71717A;
  --text-inverse:    #0A0A0F;

  /* === BORDER === */
  --border-default: #1E1E2A;
  --border-strong:  #2A2A3A;

  /* === ACCENT === */
  --accent:         #8B5CF6;   /* Slightly lighter for dark bg */
  --accent-hover:   #A78BFA;
  --accent-active:  #7C3AED;
  --accent-subtle:  rgba(139, 92, 246, 0.12);
  --accent-glow:    rgba(139, 92, 246, 0.25);

  /* === SEMANTIC (muted for dark) === */
  --success: #10B981;
  --warning: #F59E0B;
  --error:   #EF4444;
  --info:    #3B82F6;

  /* === SCORE COLORS === */
  --score-perfect:  #10B981;
  --score-good:     #14B8A6;
  --score-warning:  #F59E0B;
  --score-bad:      #EF4444;
}
```

### 3.3 Gradients (Used Sparingly)

```css
/* Only in hero section and key CTAs */
--gradient-hero:   linear-gradient(180deg, #0A0A0F 0%, #12121A 40%, #1A1028 100%);
--gradient-accent: linear-gradient(135deg, #7C3AED 0%, #8B5CF6 100%);
--gradient-subtle: linear-gradient(135deg, rgba(124,58,237,0.05) 0%, rgba(139,92,246,0.02) 100%);

/* Glow effect — only on primary CTA */
--glow-accent: 0 0 40px rgba(139, 92, 246, 0.15);
```

---

## 4. TYPOGRAPHY

### 4.1 Font Stack

```css
/* Primary — used for headings and body */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

/* Mono — used for code snippets, data, scores */
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap');

:root {
  --font-sans:  'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
  --font-mono:  'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace;
}
```

### 4.2 Type Scale

```css
/* Display — only for hero H1 */
--text-display: {
  font-size: 64px;
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.03em;
}

/* H1 — page titles */
--text-h1: {
  font-size: 40px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.025em;
}

/* H2 — section titles */
--text-h2: {
  font-size: 28px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

/* H3 — card titles */
--text-h3: {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.01em;
}

/* Body */
--text-body: {
  font-size: 15px;
  font-weight: 400;
  line-height: 1.65;
  letter-spacing: 0;
}

/* Small — metadata, captions */
--text-small: {
  font-size: 13px;
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: 0.01em;
}

/* Mono — data, scores, code */
--text-mono: {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.5;
  font-family: var(--font-mono);
  letter-spacing: -0.01em;
}
```

### 4.3 Typography Rules
- No font-weight below 300 (legibility)
- Headings use tighter letter-spacing
- Body uses relaxed line-height for readability
- All scores and data use monospace font
- Never use more than 2 font families

---

## 5. COMPONENT LIBRARY

### 5.1 Icon System
**Library**: Lucide React (outline style, 1.5px stroke)
**NO EMOJI** anywhere in the UI. Use icons instead.

| Purpose | Icon | Size |
|---------|------|------|
| Check / success | `CheckCircle2` | 20px |
| Warning | `AlertTriangle` | 20px |
| Error / fail | `XCircle` | 20px |
| Info | `Info` | 20px |
| Search | `Search` | 20px |
| Settings | `Settings` | 20px |
| User | `User` | 20px |
| Document | `FileText` | 20px |
| Upload | `Upload` | 20px |
| Download | `Download` | 20px |
| Chevron | `ChevronRight`, `ChevronDown` | 16px |
| Star | `Star` | 16px |
| Trophy | `Trophy` | 16px |
| Flame (streak) | `Flame` | 16px |
| Target | `Target` | 16px |
| Trend up | `TrendingUp` | 16px |
| Trend down | `TrendingDown` | 16px |
| Clock | `Clock` | 16px |
| Bar chart | `BarChart3` | 16px |
| Book | `BookOpen` | 16px |
| Message | `MessageSquare` | 16px |
| Shield | `Shield` | 16px |
| Zap (exam mode) | `Zap` | 16px |
| Eye (preview) | `Eye` | 16px |
| Refresh | `RotateCcw` | 16px |
| Send | `Send` | 16px |
| Moon | `Moon` | 20px |
| Sun | `Sun` | 20px |
| Menu | `Menu` | 20px |
| X (close) | `X` | 20px |
| Arrow left | `ArrowLeft` | 20px |
| Copy | `Copy` | 16px |
| Camera | `Camera` | 20px |
| Image | `ImagePlus` | 20px |

### 5.2 Buttons

```css
/* Primary — violet gradient, only one per section */
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: var(--gradient-accent);
  color: var(--text-inverse);
  border: none;
  border-radius: 10px;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 600;
  font-family: var(--font-sans);
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: var(--glow-accent);
}

.btn-primary:active {
  transform: translateY(0);
}

/* Secondary — bordered */
.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: transparent;
  color: var(--text-primary);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  padding: 11px 23px;
  font-size: 14px;
  font-weight: 500;
  font-family: var(--font-sans);
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-secondary:hover {
  background: var(--bg-active);
  border-color: var(--text-tertiary);
}

/* Ghost — text only */
.btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: transparent;
  color: var(--text-secondary);
  border: none;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.12s ease;
}

.btn-ghost:hover {
  background: var(--bg-active);
  color: var(--text-primary);
}

/* Icon button */
.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid var(--border-default);
  background: var(--bg-elevated);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.12s ease;
}

.btn-icon:hover {
  background: var(--bg-active);
  color: var(--text-primary);
  border-color: var(--border-strong);
}
```

### 5.3 Cards

```css
/* Standard card */
.card {
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: 12px;
  padding: 24px;
  transition: all 0.2s ease;
}

.card:hover {
  border-color: var(--border-strong);
}

/* Card with accent border (featured) */
.card-accent {
  background: var(--bg-elevated);
  border: 1px solid var(--accent-subtle);
  border-left: 3px solid var(--accent);
  border-radius: 12px;
  padding: 24px;
}

/* Glass card (hero sections only) */
.card-glass {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  padding: 32px;
}

/* Stat card */
.stat-card {
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: 12px;
  padding: 20px;
}

.stat-card .label {
  font-size: 13px;
  color: var(--text-tertiary);
  font-weight: 500;
  margin-bottom: 8px;
}

.stat-card .value {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-primary);
  font-family: var(--font-mono);
  letter-spacing: -0.02em;
}

.stat-card .trend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
  margin-top: 8px;
}

.stat-card .trend.up { color: var(--success); }
.stat-card .trend.down { color: var(--error); }
```

### 5.4 Badges / Tags

```css
.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border-radius: 6px;
  padding: 3px 10px;
  font-size: 12px;
  font-weight: 500;
  font-family: var(--font-mono);
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.badge-success {
  background: rgba(5, 150, 105, 0.1);
  color: var(--success);
  border: 1px solid rgba(5, 150, 105, 0.2);
}

.badge-warning {
  background: rgba(217, 119, 6, 0.1);
  color: var(--warning);
  border: 1px solid rgba(217, 119, 6, 0.2);
}

.badge-error {
  background: rgba(220, 38, 38, 0.1);
  color: var(--error);
  border: 1px solid rgba(220, 38, 38, 0.2);
}

.badge-info {
  background: rgba(37, 99, 235, 0.1);
  color: var(--info);
  border: 1px solid rgba(37, 99, 235, 0.2);
}

.badge-accent {
  background: var(--accent-subtle);
  color: var(--accent);
  border: 1px solid rgba(124, 58, 237, 0.15);
}
```

### 5.5 Inputs

```css
.input {
  width: 100%;
  background: var(--bg-base);
  border: 1px solid var(--border-default);
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 14px;
  font-family: var(--font-sans);
  color: var(--text-primary);
  transition: all 0.15s ease;
}

.input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-subtle);
  outline: none;
}

.input::placeholder {
  color: var(--text-tertiary);
}

.textarea {
  composes: input;
  min-height: 160px;
  resize: vertical;
  line-height: 1.7;
  font-size: 15px;
}
```

### 5.6 Progress Bars

```css
.progress-bar {
  width: 100%;
  height: 6px;
  background: var(--bg-active);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 3px;
  background: var(--accent);
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}
```

### 5.7 Tables

```css
.criteria-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}

.criteria-table th {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-default);
  text-align: left;
}

.criteria-table td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-default);
  font-size: 14px;
  color: var(--text-primary);
}

.criteria-table tr:last-child td {
  border-bottom: none;
}

.criteria-table tr:hover td {
  background: var(--bg-elevated);
}
```

---

## 6. ANIMATION SYSTEM

### 6.1 Principles
- Duration: 150ms-400ms (faster is better)
- Easing: `cubic-bezier(0.4, 0, 0.2, 1)` for UI, spring for interactions
- Only animate `transform` and `opacity` (GPU accelerated)
- Respect `prefers-reduced-motion`
- Animations communicate state, not decorate

### 6.2 Page Transitions

```css
.page-enter {
  animation: pageIn 0.35s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

@keyframes pageIn {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}
```

### 6.3 Staggered List Items

```css
.stagger-item {
  opacity: 0;
  animation: staggerIn 0.4s ease forwards;
}

.stagger-item:nth-child(1) { animation-delay: 0ms; }
.stagger-item:nth-child(2) { animation-delay: 60ms; }
.stagger-item:nth-child(3) { animation-delay: 120ms; }
.stagger-item:nth-child(4) { animation-delay: 180ms; }
.stagger-item:nth-child(5) { animation-delay: 240ms; }

@keyframes staggerIn {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
```

### 6.4 Score Reveal Animation

```css
@keyframes scoreCount {
  from { transform: scale(0.8); opacity: 0; }
  50%  { transform: scale(1.05); }
  to   { transform: scale(1); opacity: 1; }
}

.score-reveal {
  animation: scoreCount 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}
```

### 6.5 Skeleton Loading

```css
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.skeleton {
  background: linear-gradient(
    90deg,
    var(--bg-elevated) 25%,
    var(--bg-active) 50%,
    var(--bg-elevated) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 6px;
}
```

### 6.6 Hover Lift (cards, buttons)

```css
.hover-lift {
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.hover-lift:hover {
  transform: translateY(-2px);
}
```

### 6.7 Framer Motion Variants (for React)

```javascript
// src/lib/motion.js
export const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] },
};

export const staggerContainer = {
  animate: {
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
};

export const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
  transition: { type: "spring", stiffness: 400, damping: 30 },
};

export const slideInRight = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
};
```

---

## 7. LAYOUT SYSTEM

### 7.1 Bento Grid (Feature Showcase)

```css
.bento-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  max-width: 1120px;
  margin: 0 auto;
}

.bento-cell {
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: 16px;
  padding: 28px;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
}

.bento-cell:hover {
  border-color: var(--border-strong);
  transform: translateY(-2px);
}

.bento-hero {
  grid-column: span 2;
  grid-row: span 2;
}

.bento-wide {
  grid-column: span 2;
}

@media (max-width: 768px) {
  .bento-grid {
    grid-template-columns: 1fr;
  }
  .bento-hero, .bento-wide {
    grid-column: span 1;
    grid-row: span 1;
  }
}
```

### 7.2 Spacing Scale

```css
--space-1:  4px;
--space-2:  8px;
--space-3:  12px;
--space-4:  16px;
--space-5:  20px;
--space-6:  24px;
--space-8:  32px;
--space-10: 40px;
--space-12: 48px;
--space-16: 64px;
--space-20: 80px;
--space-24: 96px;
```

### 7.3 Container Widths

```css
--container-sm:  640px;   /* Forms, dialogs */
--container-md:  768px;   /* Content pages */
--container-lg:  1024px;  /* Dashboard */
--container-xl:  1200px;  /* Landing sections */
--container-2xl: 1400px;  /* Full-width sections */
```

---

## 8. PAGE ARCHITECTURE

### 8.1 Landing Page

```
Section 1: Hero
  - Logo (text, no image)
  - H1: «Проверь сочинение. Сдай на максимум.»
  - Subtitle: «AI-анализ по критериям ФИПИ. Точный разбор, персональные рекомендации, отслеживание прогресса.»
  - Primary CTA: «Начать проверку»
  - Secondary CTA: «Узнать больше»
  - Right side: abstract geometric shape or product screenshot
  - Stats row below: 50 000 проверок | 92% точность | 15 000 учеников

Section 2: How It Works
  - 3 columns, numbered steps
  - Step 1: «Загрузи текст» (icon: Upload)
  - Step 2: «Получи разбор» (icon: FileText)
  - Step 3: «Работай над ошибками» (icon: RotateCcw)

Section 3: Features (Bento Grid)
  - Large: «Проверка по критериям ФИПИ» — all 10 criteria, detailed breakdown
  - Medium: «Отслеживание прогресса» — charts, streak, analytics
  - Medium: «Работа над ошибками» — diff view, iterative improvement
  - Small: «OCR рукописного текста» — photo to text
  - Small: «Режим экзамена» — 3.5h timer, realistic conditions
  - Small: «AI-репетитор» — Socratic chat

Section 4: Accuracy Proof
  - «92% совпадение с экспертами ФИПИ»
  - Comparison chart: our scores vs human expert scores
  - Quote from certified examiner

Section 5: Pricing
  - 3 tiers: Free, Pro (199/mo), Tutor (499/mo)
  - Feature comparison table

Section 6: CTA
  - «Начни готовиться прямо сейчас»
  - Single large button
  - No registration required for first check

Footer
  - Links: About, Criteria, FAQ, Contact, Privacy
  - Social: Telegram, VK
  - Copyright
```

### 8.2 Checker Page

```
Left panel (input):
  - Subject selector (dropdown)
  - Essay type selector (dropdown)
  - Large textarea with word/char counter
  - Buttons: Upload photo, Paste from clipboard, Load file
  - Primary CTA: «Проверить» (disabled if empty)

Right panel (result) — slides in after check:
  - Score header: large number with animated counter
  - Progress bar showing score/max
  - Criteria table with individual scores
  - Error highlights inline in text
  - Top 3 recommendations
  - Action buttons: Ask AI tutor, Check revised version, Download PDF
```

### 8.3 Dashboard Page

```
Header: Greeting + date + streak flame icon

Row 1: 4 stat cards
  - Total checks
  - Average score
  - Current streak (days)
  - XP to next level

Row 2: Progress chart (line graph)
  - X: dates
  - Y: scores
  - Trend line

Row 3: Error heatmap + Achievements
  - Left: criteria heatmap (weeks x criteria)
  - Right: achievement cards grid

Row 4: Personal plan
  - 3 prioritized action items

Row 5: Recent work history table
```

---

## 9. FEATURE SPECIFICATIONS

### 9.1 Essay Checking Engine

```
Input: text + subject + essay_type
Process:
  1. Validate input (min 100 chars, max 5000)
  2. Check cache (hash of text)
  3. If cached -> return cached result
  4. If not cached -> send to Gemini 2.5 Flash
  5. Parse JSON response with Pydantic
  6. If validation fails -> retry up to 3 times
  7. If all retries fail -> fallback to simple mode
  8. Save to database
  9. Cache result (TTL: 24h)
  10. Update user stats (streak, XP, achievements)
  11. Return result

Output: EssayResult (Pydantic model)
  - total_score: int
  - max_score: int
  - criteria: List[CriterionResult]
  - strengths: List[str]
  - weaknesses: List[str]
  - recommendations: List[str]
  - error_details: List[ErrorDetail]
  - motivational_message: str
```

### 9.2 Key Rotation System (Gemini API)

```
Problem: Gemini 2.5 Flash free tier has 1500 requests/day limit
Solution: Pool of API keys with automatic rotation

Strategy:
  1. Maintain pool of N keys in GEMINI_API_KEYS env var (comma-separated)
  2. Track requests per key per day
  3. On HTTP 429 (PerDay exceeded):
     - Mark current key as exhausted
     - Switch to next available key
     - Log the switch
  4. On HTTP 429 (RPM exceeded):
     - Wait 60 seconds
     - Retry with same key
     - Max 3 retries, then switch key
  5. On all keys exhausted:
     - Raise RateLimitAllKeysError
     - Show user message: "Try again after 03:00 MSK"
  6. Daily reset at 00:00 UTC (03:00 MSK):
     - Reset all key counters
     - Start from key #1

Thread-safe: asyncio.Lock for all state mutations
Global singleton: One manager instance per process
```

### 9.3 Achievement System

```
Achievements unlock based on user actions:

Student:
  first_check        -> 50 XP  -> "First Check"
  five_checks        -> 100 XP -> "Writer"
  ten_checks         -> 200 XP -> "Practitioner"
  streak_7           -> 150 XP -> "On Fire"
  streak_30          -> 500 XP -> "Dedicated"
  score_18_plus      -> 200 XP -> "Good Start"
  score_20_plus      -> 250 XP -> "Strong"
  score_perfect      -> 500 XP -> "Expert"
  improvement_3      -> 200 XP -> "Growth"
  improvement_5      -> 350 XP -> "Breakthrough"
  diff_used          -> 100 XP -> "Working on Mistakes"
  exam_mode_complete -> 150 XP -> "Exam Ready"
  trainer_complete   -> 300 XP -> "Scholar"
  all_criteria_max   -> 400 XP -> "Flawless"

Tutor:
  first_student      -> 100 XP -> "Mentor"
  ten_students       -> 200 XP -> "Teacher"
  fifty_checks       -> 300 XP -> "Experienced"
  avg_improvement_3  -> 500 XP -> "Star Teacher"

Level calculation: level = floor(1 + sqrt(xp / 100))
  Level 1: 0 XP
  Level 2: 100 XP
  Level 3: 400 XP
  Level 4: 900 XP
  Level 5: 1600 XP
  Level 6: 2500 XP
  Level 7: 3600 XP
  Level 8: 4900 XP
  Level 9: 6400 XP
  Level 10: 8100 XP
```

### 9.4 Streak System

```
Rules:
  - Streak increments when user checks an essay on a new day
  - Streak resets to 0 if user misses 1 day
  - Streak is tracked in users table
  - Visual: Flame icon + number
  - Milestones: 7 days, 14 days, 30 days, 60 days, 100 days
  - Streak protection: 1 "freeze" per month (Pro feature)
```

### 9.5 Anti-Cheat Detection

```
Checks performed on every submission:

1. Template detection:
   - Compare against database of known essay templates
   - Flag if >60% similarity to any template
   - Show warning: "This looks like a template. Examiners will notice."

2. AI-generated text detection:
   - Analyze writing patterns (sentence length variance, vocabulary diversity)
   - Check for AI-typical phrases and structures
   - Flag probability score: 0-100%

3. Copy-paste detection:
   - Check against web sources (if grounding enabled)
   - Flag if large blocks match external sources

Output: Risk assessment with specific flagged passages
Never auto-reject — always show as warning for student awareness
```

### 9.6 Exam Mode

```
Features:
  - Timer: 3 hours 30 minutes (real EGE duration)
  - Fullscreen mode (browser API)
  - No AI help available during exam
  - No copy-paste from external sources
  - Word counter visible
  - Auto-save every 30 seconds
  - Warning at 30 min, 15 min, 5 min remaining
  - When time expires -> submit and check
  - Results shown immediately after submission
  - Comparison with practice scores
```

### 9.7 AI Tutor Chat

```
Protocol: Socratic Method
  - Never give direct answers
  - Ask guiding questions
  - Help student discover the solution
  - Reference specific parts of their essay
  - Suggest improvements, don't rewrite

Rate limiting:
  - Free: 10 questions/day
  - Pro: 50 questions/day
  - Tutor: unlimited

Context:
  - Each question includes the essay result as context
  - Chat history persists for the session
  - Can reference previous answers
```

### 9.8 OCR (Handwritten Text Recognition)

```
Pipeline:
  1. User uploads photo (JPG/PNG, max 10MB)
  2. Frontend compresses to <2MB
  3. Backend receives image
  4. Preprocessing:
     - Binarization (Otsu's method)
     - Deskew (rotation correction)
     - Noise reduction
     - Contrast enhancement
  5. Tesseract.js recognition
  6. Confidence check:
     - If avg confidence < 60% -> warn user
     - Highlight low-confidence regions
     - Allow manual correction
  7. Recognized text -> Essay Checking Engine
  8. Return result with OCR confidence score
```

### 9.9 Diff Mode

```
Input: original essay ID + revised text
Process:
  1. Fetch original essay and its result
  2. Run new check on revised text
  3. Compute diff:
     - Removed text (red strikethrough)
     - Added text (green highlight)
     - Modified text (yellow highlight)
  4. Compare scores:
     - Per-criterion changes
     - Overall score delta
  5. Identify which errors were fixed
  6. Identify remaining errors
  7. Generate improvement report

Output:
  - Side-by-side comparison view
  - Score change summary
  - "You fixed X of Y errors"
  - Remaining issues list
```

---

## 10. BACKEND ARCHITECTURE

### 10.1 Tech Stack

```
Language:     Python 3.12
Framework:    FastAPI (async)
AI:           Google Gemini 2.5 Flash via google-genai
Database:     Supabase (PostgreSQL)
Cache:        Redis
Auth:         Supabase Auth (JWT)
Proxy:        Proxy Manager v6.0 (Xray-core)
Validation:   Pydantic v2
Logging:      loguru
Config:       pydantic-settings
```

### 10.2 Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app + lifespan
│   ├── config.py            # pydantic-settings config
│   ├── api/
│   │   ├── __init__.py
│   │   ├── v1/
│   │   │   ├── __init__.py
│   │   │   ├── essay.py     # POST /check, /diff, /image
│   │   │   ├── user.py      # GET /profile, /streak
│   │   │   ├── analytics.py # GET /heatmap, /forecast
│   │   │   ├── chat.py      # POST /ask
│   │   │   ├── trainer.py   # GET /steps, POST /complete
│   │   │   └── tutor.py     # GET /students, POST /feedback
│   │   └── dependencies.py  # Auth dependency, rate limiter
│   ├── services/
│   │   ├── __init__.py
│   │   ├── gemini_service.py       # AI checking + chat
│   │   ├── key_manager.py          # API key rotation
│   │   ├── scoring_service.py      # Score calculation
│   │   ├── achievement_service.py  # Achievement system
│   │   ├── ocr_service.py          # Handwritten text recognition
│   │   ├── diff_service.py         # Text comparison
│   │   ├── anti_cheat_service.py   # Template + AI detection
│   │   ├── analytics_service.py    # Progress analytics
│   │   └── notification_service.py # Email/Telegram notifications
│   ├── models/
│   │   ├── __init__.py
│   │   ├── essay.py         # Pydantic models for essay
│   │   ├── user.py          # User models
│   │   ├── achievement.py   # Achievement models
│   │   └── analytics.py     # Analytics models
│   ├── db/
│   │   ├── __init__.py
│   │   ├── supabase.py      # Supabase client
│   │   └── redis.py         # Redis client
│   ├── proxy/
│   │   ├── __init__.py
│   │   └── manager.py       # Proxy Manager integration
│   └── utils/
│       ├── __init__.py
│       ├── validators.py    # Input validation
│       └── helpers.py       # Utility functions
├── shared/
│   ├── rubrics/             # FIPI criteria JSON files
│   ├── prompts/             # AI prompt templates
│   └── schemas/             # JSON schemas
├── tests/
│   ├── test_essay.py
│   ├── test_key_manager.py
│   └── test_achievements.py
├── requirements.txt
├── Dockerfile
└── .env.example
```

### 10.3 API Key Rotation Implementation

```python
"""
Gemini API Key Manager with automatic rotation.

Strategy:
- Pool of N keys from GEMINI_API_KEYS env var (comma-separated)
- On 429 PerDay -> mark key exhausted, switch to next
- On 429 RPM -> wait 60s, retry same key (max 3 times)
- All keys exhausted -> RateLimitAllKeysError
- Daily reset at 00:00 UTC (03:00 MSK)
- Thread-safe with asyncio.Lock
"""

import asyncio
import os
from datetime import datetime, timezone
from dataclasses import dataclass, field
from loguru import logger


class RateLimitError(Exception):
    """Current key exhausted daily limit — need rotation."""
    pass


class RateLimitAllKeysError(Exception):
    """All keys exhausted daily limit."""
    pass


@dataclass
class GeminiKey:
    key: str
    index: int                          # 1-based position
    exhausted: bool = False             # daily limit reached
    exhausted_at: datetime | None = None
    requests_today: int = 0
    errors_today: int = 0

    @property
    def short(self) -> str:
        """Masked key for logs: AIzaS...xkY"""
        return f"{self.key[:7]}...{self.key[-3:]}"

    def mark_exhausted(self):
        self.exhausted = True
        self.exhausted_at = datetime.now(timezone.utc)
        logger.warning(
            f"Key #{self.index} ({self.short}) exhausted — switching"
        )

    def reset(self):
        self.exhausted = False
        self.exhausted_at = None
        self.requests_today = 0
        self.errors_today = 0
        logger.info(f"Key #{self.index} ({self.short}) reset (new day)")


class GeminiKeyManager:
    """
    API key pool with automatic rotation.

    Usage:
        key_manager = GeminiKeyManager(keys=["key1", "key2"])
        api_key = key_manager.current_key
        ...on 429 PerDay...
        key_manager.mark_current_exhausted()
        api_key = key_manager.current_key  # auto-switched
    """

    def __init__(self, keys: list[str]):
        if not keys:
            raise ValueError("Key list is empty!")

        self._keys = [
            GeminiKey(key=k.strip(), index=i + 1)
            for i, k in enumerate(keys)
            if k.strip()
        ]
        self._current_idx = 0
        self._lock = asyncio.Lock()
        self._last_reset_date: str = self._today_utc()

        logger.info(
            f"KeyManager: {len(self._keys)} keys loaded. "
            f"Active: #{self._keys[0].index} ({self._keys[0].short})"
        )

    @property
    def current_key(self) -> str:
        """Returns active key. Auto-switches if exhausted."""
        self._maybe_reset_daily()
        key = self._keys[self._current_idx]
        if key.exhausted:
            for i, k in enumerate(self._keys):
                if not k.exhausted:
                    self._current_idx = i
                    logger.info(f"Auto-switch to key #{k.index} ({k.short})")
                    return k.key
            raise RateLimitAllKeysError(self._all_exhausted_message())
        return key.key

    @property
    def current_key_info(self) -> GeminiKey:
        return self._keys[self._current_idx]

    def status(self) -> str:
        parts = []
        for k in self._keys:
            icon = "OK" if not k.exhausted else "EXHAUSTED"
            active = " <- ACTIVE" if k is self.current_key_info else ""
            parts.append(
                f"  [{icon}] Key #{k.index} ({k.short}) "
                f"req={k.requests_today} err={k.errors_today}{active}"
            )
        return "\n".join(parts)

    def available_count(self) -> int:
        return sum(1 for k in self._keys if not k.exhausted)

    async def mark_current_exhausted(self) -> str:
        """Mark current key exhausted, switch to next available."""
        async with self._lock:
            current = self._keys[self._current_idx]
            current.mark_exhausted()

            total = len(self._keys)
            for offset in range(1, total + 1):
                next_idx = (self._current_idx + offset) % total
                candidate = self._keys[next_idx]
                if not candidate.exhausted:
                    self._current_idx = next_idx
                    logger.info(
                        f"Rotated: #{current.index} -> #{candidate.index} "
                        f"({candidate.short}). Available: {self.available_count()}/{total}"
                    )
                    return candidate.key

            raise RateLimitAllKeysError(self._all_exhausted_message())

    async def handle_429(self, response_headers: dict) -> str | None:
        """
        Handle 429 response from Gemini API.

        Returns:
            - None: RPM limit, wait and retry same key
            - New key string: PerDay limit, switched to new key
            - Raises RateLimitAllKeysError: all keys exhausted
        """
        error_type = response_headers.get("x-goog-quota-type", "unknown")

        if error_type == "RESOURCE_EXHAUSTED_PER_DAY":
            # Daily limit — switch key
            return await self.mark_current_exhausted()

        elif error_type == "RESOURCE_EXHAUSTED_PER_MINUTE":
            # RPM limit — wait and retry same key
            wait_time = 60
            logger.warning(
                f"RPM limit on key #{self.current_key_info.index}. "
                f"Waiting {wait_time}s before retry."
            )
            await asyncio.sleep(wait_time)
            return self.current_key

        else:
            # Unknown 429 — treat as daily limit
            logger.error(f"Unknown 429 type: {error_type}")
            return await self.mark_current_exhausted()

    def increment_requests(self):
        self._keys[self._current_idx].requests_today += 1

    def increment_errors(self):
        self._keys[self._current_idx].errors_today += 1

    def _today_utc(self) -> str:
        return datetime.now(timezone.utc).strftime("%Y-%m-%d")

    def _maybe_reset_daily(self):
        """Reset all key counters at start of new UTC day (03:00 MSK)."""
        today = self._today_utc()
        if today != self._last_reset_date:
            self._last_reset_date = today
            for key in self._keys:
                key.reset()
            self._current_idx = 0
            logger.info(
                f"New day (UTC): all {len(self._keys)} keys reset, "
                f"starting with #{self._keys[0].index}"
            )

    def _all_exhausted_message(self) -> str:
        msk_reset = "03:00 MSK (00:00 UTC)"
        return (
            f"All {len(self._keys)} Gemini keys have reached daily limit.\n"
            f"Limits reset at {msk_reset}.\n"
            f"Add more keys to GEMINI_API_KEYS in .env file."
        )


# Global singleton
_manager: GeminiKeyManager | None = None

def _load_keys() -> list[str]:
    """
    Load keys from env with priority:
    1. GEMINI_API_KEYS (comma-separated, from settings or env)
    2. GEMINI_API_KEY (single key)
    """
    try:
        from config import settings

        if hasattr(settings, 'gemini_api_keys') and settings.gemini_api_keys:
            keys = [k.strip() for k in settings.gemini_api_keys.split(",") if k.strip()]
            if keys:
                return keys

        if hasattr(settings, 'gemini_api_key') and settings.gemini_api_key:
            return [settings.gemini_api_key.strip()]

    except Exception as e:
        logger.warning(f"Cannot read keys from settings: {e}")

    # Fallback: os.environ
    multi = os.environ.get("GEMINI_API_KEYS", "").strip()
    if multi:
        keys = [k.strip() for k in multi.split(",") if k.strip()]
        if keys:
            return keys

    single = os.environ.get("GEMINI_API_KEY", "").strip()
    if single:
        return [single]

    return []


def get_key_manager() -> GeminiKeyManager:
    """Return global key manager singleton. Creates on first call."""
    global _manager
    if _manager is None:
        keys = _load_keys()
        if not keys:
            raise RuntimeError(
                "No Gemini keys found! "
                "Set GEMINI_API_KEYS=key1,key2,... in .env file."
            )
        _manager = GeminiKeyManager(keys)
    return _manager


def reset_manager():
    """For testing — reset singleton."""
    global _manager
    _manager = None
```

### 10.4 Gemini Service with Key Rotation

```python
"""AI essay checking service with automatic key rotation."""

import json
import asyncio
from google import genai
from google.genai import types
from google.api_core.exceptions import ResourceExhausted
from loguru import logger

from app.services.key_manager import (
    get_key_manager,
    RateLimitAllKeysError,
)
from app.models.essay import EssayResult
from app.db.redis import redis_client

GEMINI_MODEL = "gemini-2.5-flash"
CACHE_TTL = 86400  # 24 hours
MAX_RETRIES = 3


class GeminiService:
    def __init__(self):
        self._system_prompt = self._load_prompt("check_essay.txt")
        self._chat_prompt = self._load_prompt("chat_tutor.txt")
        self._key_manager = get_key_manager()

    def _load_prompt(self, filename: str) -> str:
        import os
        path = os.path.join("shared", "prompts", filename)
        with open(path, "r", encoding="utf-8") as f:
            return f.read()

    def _create_client(self, api_key: str):
        return genai.Client(api_key=api_key)

    async def check_essay(self, text: str, subject: str = "russian") -> EssayResult:
        # Check cache
        cache_key = f"essay:{hash(text)}"
        cached = await redis_client.get(cache_key)
        if cached:
            logger.info("Cache hit for essay check")
            return EssayResult.model_validate_json(cached)

        # Load prompt
        prompt = f"{self._system_prompt}\n\nSubject: {subject}\n\nEssay text:\n{text}"

        # Try with key rotation
        for attempt in range(MAX_RETRIES):
            api_key = self._key_manager.current_key
            client = self._create_client(api_key)

            try:
                response = await asyncio.to_thread(
                    client.models.generate_content,
                    model=GEMINI_MODEL,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        temperature=0.3,
                        max_output_tokens=4096,
                        response_mime_type="application/json",
                    ),
                )

                # Success
                self._key_manager.increment_requests()
                result_data = json.loads(response.text)
                result = EssayResult(**result_data)

                # Cache
                await redis_client.setex(cache_key, CACHE_TTL, result.model_dump_json())

                logger.info(
                    f"Essay checked: score={result.total_score}/{result.max_score} "
                    f"(key #{self._key_manager.current_key_info.index})"
                )
                return result

            except ResourceExhausted as e:
                # Check if PerDay or RPM
                error_details = str(e)
                if "PER_DAY" in error_details.upper() or "daily" in error_details.lower():
                    try:
                        await self._key_manager.mark_current_exhausted()
                        logger.warning(f"Key exhausted, rotated. Attempt {attempt + 1}")
                    except RateLimitAllKeysError:
                        raise RuntimeError(
                            "All API keys exhausted. Try again after 03:00 MSK."
                        )
                else:
                    # RPM limit
                    logger.warning(f"RPM limit hit. Waiting 60s. Attempt {attempt + 1}")
                    await asyncio.sleep(60)

            except Exception as e:
                self._key_manager.increment_errors()
                logger.error(f"Gemini API error (attempt {attempt + 1}): {e}")
                if attempt < MAX_RETRIES - 1:
                    await asyncio.sleep(2 ** attempt)  # exponential backoff
                else:
                    raise RuntimeError(f"AI check failed after {MAX_RETRIES} attempts: {e}")

        raise RuntimeError("Unexpected: all retries exhausted")

    async def chat_ask(self, question: str, context: dict) -> str:
        """Socratic AI tutor chat."""
        prompt = (
            f"{self._chat_prompt}\n\n"
            f"Essay context: {json.dumps(context, ensure_ascii=False)}\n\n"
            f"Student question: {question}"
        )

        api_key = self._key_manager.current_key
        client = self._create_client(api_key)

        try:
            response = await asyncio.to_thread(
                client.models.generate_content,
                model=GEMINI_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.7,
                    max_output_tokens=2048,
                ),
            )
            self._key_manager.increment_requests()
            return response.text
        except ResourceExhausted:
            await self._key_manager.mark_current_exhausted()
            # Retry with new key
            api_key = self._key_manager.current_key
            client = self._create_client(api_key)
            response = await asyncio.to_thread(
                client.models.generate_content,
                model=GEMINI_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.7,
                    max_output_tokens=2048,
                ),
            )
            self._key_manager.increment_requests()
            return response.text
```

---

## 11. DATABASE SCHEMA

```sql
-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    role TEXT DEFAULT 'student' CHECK (role IN ('student', 'tutor', 'parent')),
    streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    xp INTEGER DEFAULT 0,
    freeze_tokens INTEGER DEFAULT 1,
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Essays
CREATE TABLE essays (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    essay_type TEXT NOT NULL,
    text TEXT NOT NULL,
    image_url TEXT,
    ocr_text TEXT,
    ocr_confidence FLOAT,
    result JSONB,
    score INTEGER,
    max_score INTEGER,
    is_exam BOOLEAN DEFAULT FALSE,
    exam_id UUID,
    anti_cheat_risk FLOAT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Errors
CREATE TABLE errors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    essay_id UUID REFERENCES essays(id) ON DELETE CASCADE,
    error_type TEXT NOT NULL,
    error_text TEXT NOT NULL,
    correction TEXT,
    is_fixed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Achievements
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    achievement_key TEXT NOT NULL,
    unlocked_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, achievement_key)
);

-- Daily Progress
CREATE TABLE daily_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    criteria_scores JSONB,
    total_score INTEGER,
    essay_id UUID REFERENCES essays(id),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, date)
);

-- Tutor-Student Relations
CREATE TABLE tutor_students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tutor_id UUID REFERENCES users(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(tutor_id, student_id)
);

-- Tutor Feedback
CREATE TABLE tutor_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    essay_id UUID REFERENCES essays(id) ON DELETE CASCADE,
    tutor_id UUID REFERENCES users(id) ON DELETE CASCADE,
    comment TEXT,
    score_override INTEGER,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Chat Messages
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    essay_id UUID REFERENCES essays(id),
    role TEXT CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Exam Sessions
CREATE TABLE exam_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    topic TEXT,
    start_time TIMESTAMP DEFAULT NOW(),
    end_time TIMESTAMP,
    duration_minutes INTEGER,
    text TEXT,
    result JSONB,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_essays_user_id ON essays(user_id);
CREATE INDEX idx_essays_created ON essays(created_at DESC);
CREATE INDEX idx_errors_essay ON errors(essay_id);
CREATE INDEX idx_progress_user_date ON daily_progress(user_id, date DESC);
CREATE INDEX idx_chat_user_essay ON chat_messages(user_id, essay_id);
CREATE INDEX idx_exam_user ON exam_sessions(user_id, created_at DESC);
```

---

## 12. FIPI CRITERIA 2026 — Russian Language, Task 27

```json
{
  "subject": "russian",
  "task": "ege_27",
  "year": 2026,
  "max_total_score": 22,
  "criteria": [
    {
      "id": "K1",
      "name": "Formulation of the problem",
      "max_score": 1,
      "description": "Problem of the source text is clearly formulated",
      "scoring": {
        "1": "Problem is clearly and accurately formulated",
        "0": "Problem is not formulated OR formulated with factual errors"
      }
    },
    {
      "id": "K2",
      "name": "Commentary on the problem",
      "max_score": 3,
      "description": "Commentary with 2 example-illustrations from the text",
      "scoring": {
        "3": "2 examples provided, explained, and connected to each other",
        "2": "2 examples provided but connection missing OR 1 example well explained",
        "1": "1 example without explanation OR 2 examples without connection",
        "0": "No examples OR factual errors in examples"
      }
    },
    {
      "id": "K3",
      "name": "Attitude to author's position",
      "max_score": 1,
      "description": "Author's position identified and student's agreement/disagreement stated",
      "scoring": {
        "1": "Author's position stated AND student's attitude expressed",
        "0": "Author's position not stated OR student's attitude missing"
      }
    },
    {
      "id": "K4",
      "name": "Justification of own position",
      "max_score": 2,
      "description": "Own position justified with argument from literature/history/science",
      "scoring": {
        "2": "Position stated AND supported with 1+ valid argument",
        "1": "Position stated but argument weak/unconvincing",
        "0": "Position not stated OR not justified"
      }
    },
    {
      "id": "K5",
      "name": "Logical coherence and structure",
      "max_score": 2,
      "description": "Semantic integrity, speech coherence, logical sequence",
      "scoring": {
        "2": "No logical errors, proper paragraph structure",
        "1": "1 logical error OR structural issue",
        "0": "2+ logical errors OR no paragraph division"
      }
    },
    {
      "id": "K6",
      "name": "Speech accuracy and expressiveness",
      "max_score": 1,
      "description": "No speech/stylistic errors",
      "scoring": {
        "1": "No speech errors",
        "0": "3+ speech errors"
      }
    },
    {
      "id": "K7",
      "name": "Orthography",
      "max_score": 3,
      "description": "Spelling accuracy",
      "scoring": {
        "3": "0-1 errors",
        "2": "1-2 errors",
        "1": "3-4 errors",
        "0": "5+ errors"
      }
    },
    {
      "id": "K8",
      "name": "Punctuation",
      "max_score": 3,
      "description": "Punctuation accuracy",
      "scoring": {
        "3": "0-1 errors",
        "2": "1-2 errors",
        "1": "3-5 errors",
        "0": "6+ errors"
      }
    },
    {
      "id": "K9",
      "name": "Grammar",
      "max_score": 3,
      "description": "Grammar accuracy",
      "scoring": {
        "3": "0-1 errors",
        "2": "1-2 errors",
        "1": "3-4 errors",
        "0": "5+ errors"
      }
    },
    {
      "id": "K10",
      "name": "Speech norms",
      "max_score": 3,
      "description": "Speech and stylistic norms",
      "scoring": {
        "3": "0-1 violations",
        "2": "1-2 violations",
        "1": "3-4 violations",
        "0": "5+ violations"
      }
    }
  ]
}
```

---

## 13. ENVIRONMENT VARIABLES

```bash
# .env.example

# === GEMINI API (Key Rotation) ===
# Multiple keys separated by comma
GEMINI_API_KEYS=key1,key2,key3,key4

# Or single key
GEMINI_API_KEY=your_single_key

# === SUPABASE ===
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_key

# === REDIS ===
REDIS_URL=redis://localhost:6379

# === APP ===
APP_ENV=development
APP_SECRET_KEY=your-secret-key-here
CORS_ORIGINS=http://localhost:5173,https://anti-sliv.ru

# === PROXY MANAGER ===
PROXY_SUBSCRIPTION_VLESS=https://vpnd.io/subscription/vless/...
PROXY_SUBSCRIPTION_SS=https://vpnd.io/subscription/ss/...
PROXY_TG_TOKEN=your_telegram_bot_token
PROXY_DB_HOST=your_supabase_pooler_host
PROXY_DB_PORT=6543

# === TELEGRAM NOTIFICATIONS ===
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_ADMIN_CHAT_ID=your_chat_id
```

---

## 14. RULES FOR ANY AI WORKING ON THIS PROJECT

1. **NEVER use emoji** in UI components, labels, buttons, or any visible text. Use Lucide icons instead.
2. **ALWAYS use the color system** defined above. Do not invent new colors.
3. **ALWAYS use the typography scale** defined above. Do not use arbitrary font sizes.
4. **ALWAYS use the component styles** defined above. Do not create duplicate styles.
5. **Dark mode is primary**. Light mode is secondary. Design dark-first.
6. **No pure black (#000000)**. Use near-blacks (#0A0A0F, #12121A, #1A1A25).
7. **Elevation = lighter background**, not heavier shadows (in dark mode).
8. **Every animation must have a purpose**. No decorative animations.
9. **Every component must be accessible**. ARIA labels, focus states, reduced-motion support.
10. **Python 3.12 syntax**. Use type hints, match statements, walrus operator where appropriate.
11. **FastAPI is async**. Use `async def` for all endpoints and service methods.
12. **Pydantic v2 for all data models**. Never use raw dicts for API responses.
13. **Key rotation is mandatory**. Never hardcode a single API key.
14. **Error messages in Russian** (user-facing) and English (developer logs).
15. **All prompts in `shared/prompts/`**. Never hardcode prompts in Python code.
16. **All rubrics in `shared/rubrics/`**. Never hardcode criteria in code.
17. **Tests required** for all services and API endpoints.
18. **No console.log in production**. Use logger.info/warning/error.

---

## 15. DEVELOPMENT WORKFLOW

### Phase 1: Foundation (Week 1-2)
- [ ] Project structure setup
- [ ] Design system (CSS variables, UI components)
- [ ] Supabase schema + policies
- [ ] Auth flow (Supabase Auth)
- [ ] Basic routing

### Phase 2: Core Checking (Week 3-4)
- [ ] Checker page (input + result display)
- [ ] Gemini API integration with key rotation
- [ ] JSON result parsing + criteria table
- [ ] Proxy Manager v6.0 integration
- [ ] Redis caching for results

### Phase 3: Dashboard (Week 5-6)
- [ ] Personal dashboard
- [ ] Progress chart (Recharts)
- [ ] Error heatmap
- [ ] Streak system
- [ ] Achievement system

### Phase 4: Learning (Week 7-8)
- [ ] Trainer (step-by-step)
- [ ] Diff mode (version comparison)
- [ ] Argument bank
- [ ] Topic generator

### Phase 5: Advanced (Week 9-10)
- [ ] AI tutor chat (Socratic)
- [ ] Exam mode (timer)
- [ ] OCR (handwritten text)
- [ ] Anti-cheat detection

### Phase 6: Polish (Week 11-12)
- [ ] Dark/light mode toggle
- [ ] Mobile responsive
- [ ] Framer Motion animations
- [ ] SEO optimization
- [ ] Production deployment

---

## 16. PRICING TIERS

| Feature | Free | Pro (199/mo) | Tutor (499/mo) |
|---------|------|--------------|----------------|
| Checks/month | 3 | 50 | Unlimited |
| Subjects | Russian only | All subjects | All subjects |
| AI Chat | No | 50 questions/day | Unlimited |
| OCR | No | Yes | Yes |
| Analytics | Basic | Full | Full + group |
| Diff mode | No | Yes | Yes |
| PDF reports | No | Yes | Yes |
| Exam mode | No | Yes | Yes |
| Student panel | No | No | Yes |
| Custom rubrics | No | No | Yes |

---

*This document is the single source of truth. Update it as the project evolves.*
*Any AI reading this: follow every rule. Ask before deviating.*
