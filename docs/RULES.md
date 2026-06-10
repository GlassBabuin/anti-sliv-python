# ANTI-SLIV — Rules & Guidelines

> **Version**: 1.0
> **Date**: 11.06.2026
> **Applies to**: Every AI, developer, and contributor working on this project

---

## MANDATORY RULES

These rules are non-negotiable. Breaking any of them is a bug.

### 1. NO EMOJI IN UI
- Never use emoji (unicode characters like 🔍, ✅, ❌, 🎯, etc.) in any user-facing text
- Use Lucide React icons instead
- Emoji are acceptable only in: developer logs, commit messages, internal documentation
- This rule exists because emoji look cheap and unprofessional in a premium product

### 2. DARK MODE IS PRIMARY
- Design dark-first, light-second
- Default theme: dark
- Light mode is an option, not the default
- Test all components in dark mode first

### 3. COLOR DISCIPLINE
- Never use pure black (#000000) — use near-blacks (#0A0A0F, #12121A, #1A1A25)
- Never use pure white (#FFFFFF) in dark mode
- Use only the defined accent color (violet #8B5CF6) — no rainbow of colors
- Semantic colors (success/warning/error/info) are for status only
- Always use CSS variables, never hardcoded colors in components

### 4. TYPOGRAPHY DISCIPLINE
- Only 2 fonts: Inter (headings + body) and JetBrains Mono (data + scores)
- Never use arbitrary font sizes — use the defined type scale
- Never use font-weight below 300 in dark mode
- Headings always use tighter letter-spacing

### 5. ANIMATION DISCIPLINE
- Every animation must have a purpose (communicate state, guide attention, provide feedback)
- Never animate for decoration only
- Only animate `transform` and `opacity` (GPU accelerated)
- Respect `prefers-reduced-motion`
- Use defined timing scale: 150ms (fast), 200ms (normal), 300ms (slow), 400ms (slower), 600ms (slowest)

### 6. COMPONENT DISCIPLINE
- Never create duplicate component styles
- Use the defined component library (buttons, cards, badges, inputs, tables, modals, toasts)
- All components must be accessible (ARIA labels, focus states, keyboard navigation)
- Minimum touch target: 44x44px on mobile

### 7. PYTHON DISCIPLINE
- Python 3.12 syntax only
- Type hints on ALL function signatures
- Use `async def` for all API endpoints and service methods
- Use Pydantic v2 for all data models — never raw dicts for API responses
- Use `match` statements where appropriate
- Use walrus operator where it improves readability

### 8. API KEY ROTATION
- Never hardcode a single API key
- Always use GeminiKeyManager for key rotation
- Keys come from GEMINI_API_KEYS env var (comma-separated)
- Handle 429 PerDay and 429 RPM differently
- Log all key switches with masked key info

### 9. ERROR MESSAGES
- User-facing errors: Russian language, clear and actionable
- Developer logs: English language, detailed with context
- Never expose stack traces to users
- Always provide a next step in error messages

### 10. PROMPTS AND RUBRICS
- Never hardcode AI prompts in Python code — use `shared/prompts/`
- Never hardcode FIPI criteria in code — use `shared/rubrics/`
- Prompts and rubrics are configuration, not code

### 11. LOADING STATES
- Never use spinning loaders for content loading — use skeleton screens
- Always show loading state within 200ms of request start
- Always show error state if request fails
- Never leave user in a "loading forever" state

### 12. SECURITY
- Never log API keys, even masked ones in production
- Never expose user data in API responses without authentication
- Always validate input on both client and server
- Rate limit all public endpoints

### 13. RESPONSIVE DESIGN
- Mobile-first approach
- Test at 3 breakpoints: 375px (mobile), 768px (tablet), 1200px (desktop)
- No horizontal scrolling at any breakpoint
- Navigation collapses to hamburger menu on mobile

### 14. ACCESSIBILITY
- All interactive elements have `aria-label`
- All images have `alt` text
- All forms have associated `label` elements
- All color-dependent information has a non-color alternative (icon, text, pattern)
- Skip navigation link on every page
- Focus-visible styles on every interactive element
- Keyboard navigation works for every page and component

---

## DESIGN REFERENCES

When in doubt about design decisions, reference these products:

| Product | What to Learn |
|---------|---------------|
| Linear.app | Dark atmosphere, spacing discipline, typography hierarchy |
| Vercel.com | Gradient usage (sparingly), developer-focused UX |
| Raycast.com | Command-driven design, warm dark tones |
| Ramp.com | Bento grid layouts, premium fintech aesthetic |
| Notion.so | Clean typography, whitespace, simplicity |
| Stripe.com | Information architecture, documentation quality |
| Apple.com | Precision, quality of materials, restraint |

---

## CODE REVIEW CHECKLIST

Before submitting any code, verify:

- [ ] No emoji in user-facing text
- [ ] Uses CSS variables, not hardcoded colors
- [ ] Uses defined type scale, not arbitrary font sizes
- [ ] All animations have purpose and respect reduced-motion
- [ ] All components are accessible
- [ ] Python functions have type hints
- [ ] Pydantic models used for API responses
- [ ] No hardcoded prompts or rubrics
- [ ] Key rotation used for Gemini API calls
- [ ] Error messages in Russian (user-facing) and English (logs)
- [ ] Loading states use skeleton screens
- [ ] Mobile responsive at all breakpoints
- [ ] Touch targets minimum 44x44px on mobile

---

## FILE ORGANIZATION

```
anti-sliv/
├── docs/           # Documentation (this folder)
│   ├── CONCEPT.md           # Master concept
│   ├── DESIGN_SYSTEM.md     # Design system reference
│   ├── RULES.md             # This file
│   └── ARCHITECTURE.md      # Technical architecture
│
├── backend/        # Python 3.12 + FastAPI
│   ├── app/
│   │   ├── api/            # Route handlers
│   │   ├── services/       # Business logic
│   │   ├── models/         # Pydantic models
│   │   ├── db/             # Database clients
│   │   ├── proxy/          # Proxy Manager integration
│   │   └── utils/          # Helpers
│   ├── shared/
│   │   ├── rubrics/        # FIPI criteria JSON
│   │   ├── prompts/        # AI prompt templates
│   │   └── schemas/        # JSON schemas
│   └── tests/              # Unit and integration tests
│
├── frontend/       # React + Vite
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── stores/         # Zustand stores
│   │   ├── lib/            # Utilities and clients
│   │   └── animations/     # Framer Motion variants
│   └── public/             # Static assets
│
└── shared/         # Shared resources
    ├── rubrics/
    ├── prompts/
    └── schemas/
```

---

## VERSIONING

- Major version: Breaking changes to API or data model
- Minor version: New features, design updates
- Patch version: Bug fixes, performance improvements

All version changes must be documented in CHANGELOG.md.

---

## WHEN TO ASK

Ask before implementing if:
- Adding a new color to the palette
- Creating a new component style that doesn't fit existing categories
- Changing the type scale
- Adding an animation not in the animation inventory
- Modifying the database schema
- Changing API response structure
- Adding a new dependency

---

*These rules exist to maintain consistency, quality, and premium feel across the entire product.*
*If a rule seems wrong, discuss it — don't break it silently.*
