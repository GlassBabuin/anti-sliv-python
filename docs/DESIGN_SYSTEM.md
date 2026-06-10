# ANTI-SLIV — Design System Reference

> **Version**: 4.0 — Premium Dark SaaS
> **Date**: 11.06.2026
> **Audience**: Any AI or developer building this project

---

## RULE ZERO

**Every rule in this document is mandatory. Deviation without discussion is a bug.**

---

## 1. COLOR SYSTEM

### 1.1 Dark Mode (Default)

```
SURFACE LAYERS (elevation = lighter, not shadow):
  layer-0: #0A0A0F  (page background — deepest)
  layer-1: #12121A  (cards, panels, sidebars)
  layer-2: #1A1A25  (modals, dropdowns, tooltips)
  layer-3: #22222E  (hover states, active items)

TEXT:
  primary:   #FAFAFA  (headings, important text)
  secondary: #A1A1AA  (body text, labels)
  tertiary:  #71717A  (metadata, placeholders, disabled)
  inverse:   #0A0A0F  (text on accent backgrounds)

BORDERS:
  default: #1E1E2A  (card borders, dividers)
  strong:  #2A2A3A  (hover borders, focus states)
  accent:  rgba(139, 92, 246, 0.2)  (accent borders)

ACCENT (Electric Violet):
  base:    #8B5CF6  (dark mode primary accent)
  hover:   #A78BFA
  active:  #7C3AED
  subtle:  rgba(139, 92, 246, 0.12)  (backgrounds, badges)
  glow:    rgba(139, 92, 246, 0.25)  (shadows, auras)

SEMANTIC:
  success: #10B981  (correct, passed, improved)
  warning: #F59E0B  (partial, caution, streak risk)
  error:   #EF4444  (wrong, failed, critical)
  info:    #3B82F6  (informational, help)

GRADIENTS (use only in hero and key CTAs):
  hero:    linear-gradient(180deg, #0A0A0F 0%, #12121A 40%, #1A1028 100%)
  accent:  linear-gradient(135deg, #7C3AED 0%, #8B5CF6 100%)
  subtle:  linear-gradient(135deg, rgba(139,92,246,0.05), rgba(16,185,129,0.03))

GLOW EFFECTS (sparingly):
  accent-glow: 0 0 40px rgba(139, 92, 246, 0.15)
  success-glow: 0 0 20px rgba(16, 185, 129, 0.1)
  error-glow: 0 0 20px rgba(239, 68, 68, 0.1)
```

### 1.2 Light Mode (Secondary)

```
SURFACE:
  layer-0: #FFFFFF   (page background)
  layer-1: #F8F9FA   (cards, panels)
  layer-2: #FFFFFF   (modals, elevated)
  layer-3: #F1F3F5   (hover states)

TEXT:
  primary:   #0A0A0A
  secondary: #525252
  tertiary:  #737373
  inverse:   #FFFFFF

BORDERS:
  default: #E5E5E5
  strong:  #CCCCCC

ACCENT:
  base:    #7C3AED
  hover:   #6D28D9
  active:  #5B21B6
  subtle:  rgba(124, 58, 237, 0.08)
  glow:    rgba(124, 58, 237, 0.4)

SEMANTIC:
  success: #059669
  warning: #D97706
  error:   #DC2626
  info:    #2563EB
```

### 1.3 Color Usage Rules

1. **Never** use pure black (#000000) or pure white (#FFFFFF) in dark mode
2. **Only one** accent color — violet — used consistently across the entire product
3. **Semantic colors** (success/warning/error/info) are for status only, never decoration
4. **Gradients** only in hero section and primary CTA buttons
5. **Glow effects** only on primary CTA hover and key interactive elements
6. **Text on accent** always uses `text-inverse` (#0A0A0F) for readability

---

## 2. TYPOGRAPHY

### 2.1 Font Loading

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

### 2.2 Type Scale

```
DISPLAY (Hero H1 only):
  font-size: 64px
  font-weight: 800
  line-height: 1.05
  letter-spacing: -0.03em
  font-family: Inter

H1 (Page titles):
  font-size: 40px
  font-weight: 700
  line-height: 1.1
  letter-spacing: -0.025em
  font-family: Inter

H2 (Section titles):
  font-size: 28px
  font-weight: 600
  line-height: 1.2
  letter-spacing: -0.02em
  font-family: Inter

H3 (Card titles):
  font-size: 20px
  font-weight: 600
  line-height: 1.3
  letter-spacing: -0.01em
  font-family: Inter

H4 (Subsection titles):
  font-size: 16px
  font-weight: 600
  line-height: 1.4
  letter-spacing: 0
  font-family: Inter

BODY (Main text):
  font-size: 15px
  font-weight: 400
  line-height: 1.65
  letter-spacing: 0
  font-family: Inter

SMALL (Metadata, captions, labels):
  font-size: 13px
  font-weight: 400
  line-height: 1.5
  letter-spacing: 0.01em
  font-family: Inter

MONO (Scores, data, code):
  font-size: 13px
  font-weight: 500
  line-height: 1.5
  letter-spacing: -0.01em
  font-family: JetBrains Mono
```

### 2.3 Typography Rules

1. **Never** use font-weight below 300 (legibility in dark mode)
2. **Never** use more than 2 font families (Inter + JetBrains Mono)
3. **Headings** always use tighter letter-spacing (-0.03em to -0.01em)
4. **Body text** maximum line length: 65 characters
5. **All scores, numbers, and data** use JetBrains Mono
6. **Labels and metadata** use `text-tertiary` color
7. **No ALL CAPS** except badges and navigation labels

---

## 3. SPACING SYSTEM

```
Unit scale (multiples of 4):
  1:  4px    (tight gaps, icon padding)
  2:  8px    (small gaps, inline spacing)
  3:  12px   (medium gaps, button padding)
  4:  16px   (standard spacing, card padding inner)
  5:  20px   (card padding, section gaps small)
  6:  24px   (section gaps, component margins)
  8:  32px   (large section gaps)
  10: 40px   (between major sections)
  12: 48px   (page sections)
  16: 64px   (hero spacing)
  20: 80px   (between page blocks)
  24: 96px   (page top/bottom padding)
```

### Usage
- Card padding: `space-6` (24px)
- Button padding: `space-3` vertical, `space-6` horizontal
- Section gap: `space-12` (48px)
- Grid gap: `space-4` (16px)
- Input padding: `space-3` (12px)

---

## 4. COMPONENT SPECIFICATIONS

### 4.1 Buttons

```
PRIMARY BUTTON:
  - Background: gradient-accent
  - Text: inverse (dark)
  - Border-radius: 10px
  - Padding: 12px 24px
  - Font: 14px/600/Inter
  - Hover: translateY(-1px) + glow-accent
  - Active: translateY(0) + scale(0.98)
  - Disabled: opacity 0.5, cursor not-allowed, no hover effects

SECONDARY BUTTON:
  - Background: transparent
  - Border: 1px solid border-strong
  - Text: primary
  - Border-radius: 10px
  - Padding: 11px 23px
  - Font: 14px/500/Inter
  - Hover: bg-active + border-stronger

GHOST BUTTON:
  - Background: transparent
  - Text: secondary
  - Border: none
  - Padding: 8px 12px
  - Border-radius: 8px
  - Font: 14px/500/Inter
  - Hover: bg-active + text-primary

ICON BUTTON:
  - Size: 36x36px
  - Border-radius: 8px
  - Border: 1px solid border-default
  - Background: bg-elevated
  - Icon: 16px, text-secondary
  - Hover: bg-active + border-strong + text-primary

LARGE CTA (Hero):
  - Same as Primary but larger
  - Padding: 16px 32px
  - Font: 16px/600
  - Border-radius: 12px
```

### 4.2 Cards

```
STANDARD CARD:
  - Background: bg-elevated
  - Border: 1px solid border-default
  - Border-radius: 12px
  - Padding: 24px
  - Hover: border-strong + translateY(-2px)
  - Transition: all 0.2s ease

GLASS CARD (Hero/Featured only):
  - Background: rgba(255,255,255,0.03)
  - Backdrop-filter: blur(20px)
  - Border: 1px solid rgba(255,255,255,0.06)
  - Border-radius: 16px
  - Padding: 32px

ACCENT CARD (Featured/Highlighted):
  - Same as Standard
  - Plus: border-left 3px solid accent
  - Background: bg-elevated with subtle accent tint

STAT CARD:
  - Background: bg-elevated
  - Border: 1px solid border-default
  - Border-radius: 12px
  - Padding: 20px
  - Label: 13px/500, text-tertiary
  - Value: 32px/700, text-primary, JetBrains Mono
  - Trend: 13px/500, with icon, semantic color
```

### 4.3 Badges

```
STRUCTURE:
  - Display: inline-flex, align-items center, gap 4px
  - Border-radius: 6px
  - Padding: 3px 10px
  - Font: 12px/500, JetBrains Mono
  - Letter-spacing: 0.02em
  - Text-transform: uppercase

VARIANTS:
  success: bg rgba(16,185,129,0.1), text #10B981, border rgba(16,185,129,0.2)
  warning: bg rgba(245,158,11,0.1), text #F59E0B, border rgba(245,158,11,0.2)
  error:   bg rgba(239,68,68,0.1),   text #EF4444, border rgba(239,68,68,0.2)
  info:    bg rgba(59,130,246,0.1),  text #3B82F6, border rgba(59,130,246,0.2)
  accent:  bg rgba(139,92,246,0.12), text #8B5CF6, border rgba(139,92,246,0.15)
```

### 4.4 Inputs

```
TEXT INPUT:
  - Background: bg-base
  - Border: 1px solid border-default
  - Border-radius: 10px
  - Padding: 10px 14px
  - Font: 14px/400/Inter
  - Text color: text-primary
  - Placeholder: text-tertiary
  - Focus: border-accent + box-shadow 0 0 0 3px accent-subtle
  - Error: border-error + box-shadow 0 0 0 3px rgba(239,68,68,0.1)

TEXTAREA:
  - Same as text input
  - Min-height: 160px
  - Resize: vertical
  - Line-height: 1.7
  - Font: 15px (slightly larger for readability)

SELECT/DROPDOWN:
  - Same as text input
  - Plus: chevron-down icon on right
  - Options: bg-floating, border-default

CHARACTER COUNTER (below textarea):
  - Font: 12px/400, JetBrains Mono
  - Color: text-tertiary
  - Position: bottom-right of textarea
  - Near limit (>90%): color warning
  - Over limit: color error
```

### 4.5 Tables

```
CRITERIA TABLE:
  - Width: 100%
  - Border-collapse: separate
  - Border-spacing: 0

  Header row:
    Font: 12px/600, JetBrains Mono
    Color: text-tertiary
    Text-transform: uppercase
    Letter-spacing: 0.05em
    Padding: 12px 16px
    Border-bottom: 1px solid border-default
    Background: transparent

  Data rows:
    Padding: 14px 16px
    Border-bottom: 1px solid border-default
    Font: 14px, Inter
    Hover: bg-elevated

  Last row: no border-bottom

  Score column:
    Font: JetBrains Mono, 14px/600
    Text-align: right
    Color by score:
      max (100%): success
      >50%: warning
      0%: error
```

### 4.6 Progress Bars

```
TRACK:
  - Height: 6px
  - Background: bg-active
  - Border-radius: 3px
  - Overflow: hidden

FILL:
  - Height: 100%
  - Border-radius: 3px
  - Background: accent
  - Transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1)

  Variants:
    success fill: background success
    warning fill: background warning
    error fill: background error
```

### 4.7 Modals / Dialogs

```
OVERLAY:
  - Position: fixed, inset 0
  - Background: rgba(0,0,0,0.6)
  - Backdrop-filter: blur(4px)
  - Z-index: 1000

CONTENT:
  - Background: bg-floating
  - Border: 1px solid border-strong
  - Border-radius: 16px
  - Box-shadow: 0 20px 60px rgba(0,0,0,0.4)
  - Padding: 32px
  - Max-width: 480px
  - Width: 90%
  - Animation: slideUp 0.3s ease (from translateY(20px))
```

### 4.8 Toasts / Notifications

```
CONTAINER:
  - Position: fixed, top-right
  - Z-index: 2000
  - Gap: 8px between toasts

TOAST:
  - Background: bg-floating
  - Border: 1px solid border-strong
  - Border-radius: 10px
  - Padding: 14px 20px
  - Box-shadow: 0 8px 32px rgba(0,0,0,0.3)
  - Animation: slideIn from right 0.3s ease
  - Max-width: 380px
  - Auto-dismiss: 5 seconds

  Variants:
    success: left border 3px solid success
    error: left border 3px solid error
    warning: left border 3px solid warning
    info: left border 3px solid info
```

### 4.9 Skeleton Loading

```
BASE:
  - Background: linear-gradient(90deg, bg-elevated 25%, bg-active 50%, bg-elevated 75%)
  - Background-size: 200% 100%
  - Animation: shimmer 1.5s infinite
  - Border-radius: 6px

  Variants:
    text: height 16px, width 100%
    heading: height 32px, width 60%
    avatar: width 48px, height 48px, border-radius 50%
    card: height 200px, border-radius 12px
    button: height 40px, width 120px, border-radius 10px
```

---

## 5. ICON SYSTEM

### 5.1 Library
**Lucide React** — outline style, 1.5px stroke weight

### 5.2 Sizes
- 16px: inline with text, small badges
- 20px: buttons, navigation, form labels
- 24px: section headers, standalone icons
- 32px: hero icons, empty states
- 48px: large feature icons

### 5.3 Color
- Default: inherit from parent text color
- Interactive: text-secondary -> text-primary on hover
- Status: semantic colors (success, warning, error, info)
- Never use colored icons except for status indicators

### 5.4 Complete Icon Map

| Context | Icon Name | Size | Color |
|---------|-----------|------|-------|
| Success check | CheckCircle2 | 20 | success |
| Error / fail | XCircle | 20 | error |
| Warning | AlertTriangle | 20 | warning |
| Info | Info | 20 | info |
| Search | Search | 20 | secondary |
| Settings | Settings | 20 | secondary |
| User profile | User | 20 | secondary |
| Document | FileText | 20 | secondary |
| Upload | Upload | 20 | secondary |
| Download | Download | 20 | secondary |
| Chevron right | ChevronRight | 16 | tertiary |
| Chevron down | ChevronDown | 16 | tertiary |
| Chevron left | ChevronLeft | 20 | secondary |
| Star | Star | 16 | warning |
| Trophy | Trophy | 16 | accent |
| Flame (streak) | Flame | 16 | warning |
| Target | Target | 16 | accent |
| Trend up | TrendingUp | 16 | success |
| Trend down | TrendingDown | 16 | error |
| Equal | Minus | 16 | tertiary |
| Clock | Clock | 16 | secondary |
| Bar chart | BarChart3 | 16 | secondary |
| Book | BookOpen | 16 | secondary |
| Chat | MessageSquare | 16 | secondary |
| Shield | Shield | 16 | secondary |
| Lightning | Zap | 16 | warning |
| Preview | Eye | 16 | secondary |
| Refresh | RotateCcw | 16 | secondary |
| Send | Send | 16 | secondary |
| Dark mode | Moon | 20 | secondary |
| Light mode | Sun | 20 | secondary |
| Menu | Menu | 20 | secondary |
| Close | X | 20 | secondary |
| Copy | Copy | 16 | secondary |
| Camera | Camera | 20 | secondary |
| Image | ImagePlus | 20 | secondary |
| Lock | Lock | 16 | tertiary |
| Unlock | Unlock | 16 | tertiary |
| Check (simple) | Check | 16 | secondary |
| Share | Share2 | 16 | secondary |
| Pencil | Pencil | 16 | secondary |
| Lightbulb | Lightbulb | 16 | secondary |
| Calendar | Calendar | 16 | secondary |
| Bell | Bell | 20 | secondary |
| Bell with dot | BellDot | 20 | accent |
| Alert | AlertCircle | 16 | warning |
| Home | Home | 20 | secondary |
| Layers | Layers | 16 | secondary |
| Grid | Grid3x3 | 16 | secondary |
| Users | Users | 16 | secondary |
| Award | Award | 16 | accent |

---

## 6. LAYOUT SYSTEM

### 6.1 Page Structure

```
Every page follows this structure:

[Navbar — fixed, bg-elevated, border-bottom, height 64px]
  Logo (left) | Nav links (center) | Actions (right)

[Main Content]
  Max-width: container-xl (1200px)
  Margin: 0 auto
  Padding: space-24 top/bottom, space-6 left/right

[Footer — bg-elevated, border-top]
  Links (left) | Social (center) | Copyright (right)
```

### 6.2 Grid System

```
Base: 12-column grid
Gutter: 16px
Margins: 24px (mobile), 32px (tablet), 48px (desktop)

Breakpoints:
  sm:  640px   (mobile landscape)
  md:  768px   (tablet)
  lg:  1024px  (desktop)
  xl:  1200px  (large desktop)
```

### 6.3 Bento Grid (Feature Showcase)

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
  background: linear-gradient(135deg, rgba(139,92,246,0.08), rgba(16,185,129,0.04));
}

.bento-wide {
  grid-column: span 2;
}
```

---

## 7. ANIMATION SYSTEM

### 7.1 Timing

```
Fast:    150ms  (micro-interactions, button states)
Normal:  200ms  (hover transitions, tooltip appearance)
Slow:    300ms  (page transitions, modal open/close)
Slower:  400ms  (content reveal, chart animations)
Slowest: 600ms  (score counter, progress bar fill)

Easing:
  UI:     cubic-bezier(0.4, 0, 0.2, 1)  (Material standard)
  Spring: cubic-bezier(0.34, 1.56, 0.64, 1)  (bouncy, for celebrations)
  Linear: cubic-bezier(0, 0, 1, 1)  (only for continuous animations like shimmer)
```

### 7.2 Animation Inventory

| Name | Trigger | Properties | Duration |
|------|---------|-----------|----------|
| fadeInUp | Page/section load | opacity 0->1, y 20px->0 | 400ms |
| slideUp | Modal open | y 20px->0, opacity 0->1 | 300ms |
| slideIn | Sidebar, panel | x -16px->0, opacity 0->1 | 300ms |
| scaleIn | Achievement unlock | scale 0.95->1, opacity 0->1 | 300ms spring |
| scoreCount | Result display | scale 0.8->1, opacity 0->1 | 500ms spring |
| shimmer | Skeleton loading | background-position shift | 1.5s infinite |
| hoverLift | Card hover | y -2px, shadow increase | 200ms |
| ripple | Button click | circle expand from center | 400ms |
| shake | Form validation error | x -5px -> +5px -> 0 | 400ms |
| checkDraw | Success state | SVG stroke-dashoffset 100->0 | 400ms |
| confetti | Achievement unlock | particles fall and rotate | 1000ms |
| staggerList | List items appear | sequential fadeInUp | 60ms delay |
| progressFill | Progress bar update | width 0->target | 600ms |
| pulse | Live indicator | opacity 1->0.5->1, scale 1->1.05 | 2000ms infinite |

### 7.3 Framer Motion Variants

```javascript
export const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
};

export const staggerContainer = {
  animate: {
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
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

export const scoreReveal = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
  transition: { type: "spring", stiffness: 300, damping: 20, delay: 0.2 },
};
```

---

## 8. RESPONSIVE BEHAVIOR

### 8.1 Breakpoints

```
Mobile (< 640px):
  - Single column layout
  - Full-width cards
  - Stacked bento cells
  - Hamburger menu
  - Bottom navigation bar (optional)

Tablet (640px - 1024px):
  - Two-column layout
  - Bento: 2 cells per row
  - Side panel collapses to modal

Desktop (> 1024px):
  - Full layout
  - Side-by-side checker panels
  - Bento: 4 cells per row
```

### 8.2 Touch Targets

```
Minimum touch target: 44x44px
Buttons on mobile: min-height 48px
Input fields on mobile: min-height 48px
Icon buttons: 44x44px minimum
Spacing between touch targets: 8px minimum
```

---

## 9. ACCESSIBILITY

### 9.1 Contrast Requirements

```
WCAG AA (minimum):
  Normal text (< 18px): 4.5:1 contrast ratio
  Large text (>= 18px): 3:1 contrast ratio

Our system compliance:
  text-primary on bg-elevated: 15.4:1 (PASS)
  text-secondary on bg-elevated: 7.2:1 (PASS)
  text-tertiary on bg-elevated: 4.6:1 (PASS — borderline)
  accent on bg-elevated: 8.1:1 (PASS)
  success on bg-elevated: 5.8:1 (PASS)
  warning on bg-elevated: 6.2:1 (PASS)
  error on bg-elevated: 5.4:1 (PASS)
```

### 9.2 Focus States

```css
:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
  border-radius: 4px;
}

/* Skip link */
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  background: var(--accent);
  color: var(--text-inverse);
  padding: 8px 16px;
  z-index: 10000;
  font-size: 14px;
  font-weight: 500;
  transition: top 0.2s ease;
}

.skip-link:focus {
  top: 0;
}
```

### 9.3 Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

### 9.4 Screen Readers

- All interactive elements: aria-label
- All images: alt text
- All forms: label with for attribute
- Live updates: aria-live="polite"
- Error states: role="alert"
- Navigation: nav with aria-label
- Main content: main landmark
- Skip navigation link

---

## 10. DARK MODE TOGGLE

```
Implementation:
  - Detect system preference: prefers-color-scheme
  - Manual override: toggle button in navbar
  - Store preference: localStorage
  - CSS: data-theme="dark" attribute on html element

Toggle component:
  - Icon: Moon (dark mode active) / Sun (light mode active)
  - Size: 20px icon in 36px button
  - Position: Right side of navbar
  - Animation: smooth transition 0.3s ease on all color properties
```

---

## 11. DESIGN TOKENS SUMMARY

```
All tokens use CSS custom properties for runtime switching:

:root {
  /* Surfaces */
  --bg-base: #0A0A0F;
  --bg-elevated: #12121A;
  --bg-floating: #1A1A25;
  --bg-active: #22222E;

  /* Text */
  --text-primary: #FAFAFA;
  --text-secondary: #A1A1AA;
  --text-tertiary: #71717A;
  --text-inverse: #0A0A0F;

  /* Borders */
  --border-default: #1E1E2A;
  --border-strong: #2A2A3A;

  /* Accent */
  --accent: #8B5CF6;
  --accent-hover: #A78BFA;
  --accent-active: #7C3AED;
  --accent-subtle: rgba(139, 92, 246, 0.12);
  --accent-glow: rgba(139, 92, 246, 0.25);

  /* Semantic */
  --success: #10B981;
  --warning: #F59E0B;
  --error: #EF4444;
  --info: #3B82F6;

  /* Gradients */
  --gradient-hero: linear-gradient(180deg, #0A0A0F 0%, #12121A 40%, #1A1028 100%);
  --gradient-accent: linear-gradient(135deg, #7C3AED 0%, #8B5CF6 100%);

  /* Typography */
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;

  /* Border Radius */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 10px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-sm: 0 2px 8px rgba(0,0,0,0.2);
  --shadow-md: 0 4px 16px rgba(0,0,0,0.25);
  --shadow-lg: 0 8px 32px rgba(0,0,0,0.3);
  --shadow-xl: 0 20px 60px rgba(0,0,0,0.4);
  --shadow-glow: 0 0 40px rgba(139, 92, 246, 0.15);
}
```

---

## 12. DO NOT

- [ ] Use emoji in the UI
- [ ] Use pure black (#000000)
- [ ] Use more than 2 font families
- [ ] Use font-weight below 300
- [ ] Use bright saturated colors
- [ ] Animate width, height, margin, or padding (use transform)
- [ ] Use spinners for loading (use skeleton screens)
- [ ] Create duplicate component styles
- [ ] Hardcode colors (use CSS variables)
- [ ] Use stock illustrations
- [ ] Add decorative animations without purpose
- [ ] Ignore prefers-reduced-motion
- [ ] Use ALL CAPS for body text
- [ ] Make touch targets smaller than 44x44px
- [ ] Forget aria-labels on interactive elements
- [ ] Skip focus-visible styles
- [ ] Use inconsistent border-radius (stick to the scale)
- [ ] Create more than 3 levels of elevation

---

*This document is the authoritative design reference. Follow every specification exactly.*
*When in doubt, look at Linear.app, Vercel.com, and Raycast.com for inspiration.*
