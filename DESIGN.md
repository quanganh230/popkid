---
name: Green Survey
description: Institutional feedback platform with a green professional identity
colors:
  green-600: "#16a34a"
  green-700: "#15803d"
  green-500: "#22c55e"
  green-400: "#4ade80"
  green-50: "#f0fdf4"
  green-900: "#14532d"
  green-100: "#dcfce7"
  green-200: "#bbf7d0"
  emerald-600: "#059669"
  emerald-200: "#a7f3d0"
  teal-700: "#0f766e"
  emerald-900: "#064e3b"
  gray-50: "#f9fafb"
  gray-100: "#f3f4f6"
  gray-200: "#e5e7eb"
  gray-300: "#d1d5db"
  gray-400: "#9ca3af"
  gray-500: "#6b7280"
  gray-600: "#374151"
  gray-700: "#4b5563"
  gray-800: "#1f2937"
  gray-900: "#111827"
  gray-950: "#030712"
  white: "#ffffff"
  black: "#000000"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontWeight: 700
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  "2xl": "20px"
spacing:
  sm: "4px"
  md: "8px"
  lg: "16px"
  xl: "24px"
  "2xl": "32px"
components:
  button-primary:
    backgroundColor: "#16a34a"
    textColor: "#ffffff"
    rounded: "12px"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "#15803d"
    textColor: "#ffffff"
    rounded: "12px"
    padding: "10px 20px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "#16a34a"
    rounded: "12px"
    padding: "10px 20px"
  card:
    backgroundColor: "#ffffff"
    rounded: "12px"
    padding: "20px"
---

# Design System: Green Survey

> **Creative North Star — "The Green Blueprint"**
>
> Green Survey is a professional institutional feedback platform. Its visual language borrows from plans, specifications, and trustworthy public infrastructure: structured grids, disciplined white space, and a green identity that signals environmental purpose without becoming decorative. The interface should feel like a well-run civic tool — credible, approachable, and organized.

---

## 1. Color Palette

The palette is anchored in green as a mark of mission, not as a lifestyle brand. Every surface is clean and well-ordered. Grays carry structure and legibility; the dark palette mirrors light with adjusted surfaces, not inverted hues.

### Brand Greens

| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| Canopy Green | <span style="display:inline-block;width:48px;height:20px;background:#16a34a;border-radius:4px;border:1px solid #e5e7eb"></span> | `#16a34a` | Primary action buttons, active nav state, CTAs |
| Forest Green | <span style="display:inline-block;width:48px;height:20px;background:#15803d;border-radius:4px;border:1px solid #e5e7eb"></span> | `#15803d` | Hover state for primary buttons, press feedback |
| Sage Green | <span style="display:inline-block;width:48px;height:20px;background:#22c55e;border-radius:4px;border:1px solid #e5e7eb"></span> | `#22c55e` | Inline accents — points, status chips, positive states |
| Light Green | <span style="display:inline-block;width:48px;height:20px;background:#4ade80;border-radius:4px;border:1px solid #e5e7eb"></span> | `#4ade80` | Decorative tints, gradient endpoints |
| Green Surface | <span style="display:inline-block;width:48px;height:20px;background:#f0fdf4;border-radius:4px;border:1px solid #e5e7eb"></span> | `#f0fdf4` | Surface tint backgrounds |
| Green Deep | <span style="display:inline-block;width:48px;height:20px;background:#14532d;border-radius:4px;border:1px solid #e5e7eb"></span> | `#14532d` | Dark mode shadows, deep emphasis |

### Category Accent Chips

Four semantic greens used exclusively for survey category chips — each is a light tint background with a darker matching text:

| Category | Background | Text | Hex Pair |
|---------|-----------|------|----------|
| Environment | <span style="display:inline-block;width:28px;height:18px;background:#d1fae5;border-radius:3px;vertical-align:middle"></span> | `#059669` | `#d1fae5` / `#059669` |
| Facilities | <span style="display:inline-block;width:28px;height:18px;background:#dbeafe;border-radius:3px;vertical-align:middle"></span> | `#2563eb` | `#dbeafe` / `#2563eb` |
| Academic | <span style="display:inline-block;width:28px;height:18px;background:#ede9fe;border-radius:3px;vertical-align:middle"></span> | `#7c3aed` | `#ede9fe` / `#7c3aed` |
| Wellbeing | <span style="display:inline-block;width:28px;height:18px;background:#fce7f3;border-radius:3px;vertical-align:middle"></span> | `#db2777` | `#fce7f3` / `#db2777` |

### Neutrals — Light Mode

| Role | Swatch | Hex | Usage |
|------|--------|-----|-------|
| Canvas | <span style="display:inline-block;width:48px;height:20px;background:#f9fafb;border-radius:4px;border:1px solid #e5e7eb"></span> | `#f9fafb` | Page background |
| Surface | <span style="display:inline-block;width:48px;height:20px;background:#ffffff;border-radius:4px;border:1px solid #e5e7eb"></span> | `#ffffff` | Card backgrounds, inputs, modals |
| Border | <span style="display:inline-block;width:48px;height:20px;background:#e5e7eb;border-radius:4px;border:1px solid #e5e7eb"></span> | `#e5e7eb` | Card borders, dividers |
| Muted Text | <span style="display:inline-block;width:48px;height:20px;background:#6b7280;border-radius:4px;border:1px solid #e5e7eb"></span> | `#6b7280` | Secondary labels, timestamps, helper text |
| Body Text | <span style="display:inline-block;width:48px;height:20px;background:#111827;border-radius:4px;border:1px solid #e5e7eb"></span> | `#111827` | Headings, primary labels, body text |

### Neutrals — Dark Mode

| Role | Swatch | Hex | Usage |
|------|--------|-----|-------|
| Canvas | <span style="display:inline-block;width:48px;height:20px;background:#030712;border-radius:4px;border:1px solid #1f2937"></span> | `#030712` | Base page background |
| Surface | <span style="display:inline-block;width:48px;height:20px;background:#111827;border-radius:4px;border:1px solid #1f2937"></span> | `#111827` | Card backgrounds |
| Border | <span style="display:inline-block;width:48px;height:20px;background:#1f2937;border-radius:4px;border:1px solid #1f2937"></span> | `#1f2937` | Card borders |
| Muted Text | <span style="display:inline-block;width:48px;height:20px;background:#9ca3af;border-radius:4px;border:1px solid #1f2937"></span> | `#9ca3af` | Secondary text |

### Named Rules

> **The One Voice Rule** — Green appears on primary actions and category chips. It never decorates page backgrounds, section dividers, or secondary UI elements. Its scarcity is its authority.

> **The Hierarchy Rule** — Gray-500 is the floor for muted text. Never go lighter. Body text at gray-400 on a white background fails 4.5:1 contrast and must not ship.

---

## 2. Typography

**Font Stack:** `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`
No external font files. System defaults communicate institutional reliability.

### Scale

| Level | Weight | Size | Usage |
|-------|--------|------|-------|
| **Display / Hero** | `700` | `clamp(2.5rem, 5vw, 3.75rem)` | Hero headlines, home page h1 only |
| **Headline** | `700` | `1.875rem – 2rem` | Page titles, section headings |
| **Title** | `600` | `1rem – 1.25rem` | Card titles, nav items, form labels |
| **Body** | `400` | `0.875rem – 1rem` | Card descriptions, form inputs, prose. Max line length 65–75ch |
| **Label** | `500` | `0.75rem` | Chip text, timestamps, axis labels |

### Character
Unpretentious and legible. System defaults communicate institutional reliability. No display font drama — no italic flourishes, no tight tracking on body copy.

---

## 3. Elevation & Shadow

Surfaces are flat at rest. Shadows appear only on hover for interactive cards, and on modals and popovers.

### Shadow Vocabulary

| Token | Value | Usage |
|-------|-------|-------|
| `shadow-sm` | `0 1px 3px rgba(0,0,0,0.06)` | Card default, light mode |
| `shadow-md` | `0 4px 10px rgba(0,0,0,0.08)` | Navbar, primary button |
| `shadow-lg` | `0 10px 20px rgba(0,0,0,0.1)` | Card hover, modal backdrop |
| `shadow-xl` | `0 20px 32px rgba(0,0,0,0.12)` | Primary button hover, CTA cards |
| `shadow-green` | `0 4px 14px rgba(22,163,74,0.25)` | Green brand shadow |
| `shadow-green-lg` | `0 8px 24px rgba(22,163,74,0.3)` | Green brand large shadow |

> **The Flat-By-Default Rule** — Surfaces are flat at rest. Shadows appear only on hover or elevation. Static cards must not carry permanent shadows.

---

## 4. Components

### Buttons

| Variant | Style | Use |
|---------|-------|-----|
| **Primary** | Green `#16a34a` bg · white text · `rounded-xl` · `shadow-md` | CTAs, main actions |
| **Primary Hover** | Green `#15803d` bg · `shadow-xl` · `translateY(-1px)` | Hover state |
| **Ghost / Secondary** | Transparent bg · green text · green border `1.5px` | Secondary actions |
| **Icon Button** | `rounded-xl` · 40×40px touch target | Icon-only controls |

> **Focus Ring** — `focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2` on all interactive elements.

### Chips

| Type | Style |
|------|-------|
| **Category chip** | Light tinted bg + dark matching text (see Category Accent table above) · `rounded-lg` · `text-xs font-semibold` |
| **Points chip** | `#f0fdf4` bg + `#16a34a` text |
| **Status chip** | Semantic color matching state — `upcoming`=blue, `ongoing`=green, `ended`=gray |

### Cards / Containers

- **Corner style:** `rounded-xl` (12px)
- **Background:** `#ffffff` (light) / `#111827` (dark) — pure surface white, never tinted
- **Border:** 1px `border-gray-200 dark:border-gray-700`
- **Shadow:** `shadow-sm` default; `shadow-lg` + `translateY(-2px)` on hover
- **Padding:** `p-5` (20px) standard, `p-6` featured

### Inputs / Fields

| State | Style |
|-------|-------|
| **Default** | White bg · 1px `border-gray-300` · `rounded-xl` · height 40–44px |
| **Focus** | `focus:border-green-500 focus:ring-2 focus:ring-green-500/20` |
| **Error** | Red-100 bg · red-600 border · red-600 ring |
| **Disabled** | Gray-100 bg · gray-400 text · `cursor-not-allowed` |

### Navigation

- **Navbar:** White/dark bg · `backdrop-blur-md` · 90% opacity · sticky · `z-50` · subtle bottom border
- **Nav links:** `rounded-xl` · `text-sm font-medium`. Active: green-600 bg + white text. Default: gray text, hover gray-100 bg
- **Logo:** Gradient green `from-green-400 to-emerald-600` · rounded-xl icon + text name
- **Mobile:** Full-width drawer with same styling

### Signature Component — Survey Card

The most distinctive card type. Contains:

```
┌──────────────────────────────────────────────────────┐
│  [Environment chip]                        [+50 pts] │
│                                                       │
│  Survey Title (2-line clamp)                          │
│  Survey description goes here... (2-line clamp)       │
│                                                       │
│  👤 Creator Name  ·  5 câu hỏi  ·  12 lượt          │
│                                                       │
│                              [Tham gia ngay →]        │
└──────────────────────────────────────────────────────┘
```

---

## 5. Motion

| Property | Value |
|----------|-------|
| Duration | 150–250ms |
| Easing | `cubic-bezier(0.25, 1, 0.5, 1)` (out-quart) |
| Card hover | `translateY(-2px)` + `shadow-lg` |
| Focus | `outline-offset: 2px` |

> Motion is state feedback only — never decorative entrance choreography. Respect `prefers-reduced-motion`.

---

## 6. Do's & Don'ts

### Do

- **Use green-600** as the sole brand accent on every primary action, active nav state, and CTA button
- **Use category color chips** (emerald/blue/violet/pink) — this is the one place where the palette expands purposefully
- **Use `backdrop-blur`** on the navbar to feel integrated with the page beneath it
- **Keep motion to 150–250ms** — state feedback only, never decorative
- **Show response counts and point values** as legitimate data, not decorative badges

### Don't

- **Don't** add side-stripe borders (`border-left` accent strips on cards) — use background tints or icon leads instead
- **Don't** use gradient text (`background-clip: text`) — solid color only
- **Don't** repeat identical card grids with no hierarchy variation
- **Don't** use gray-400 text on white backgrounds — fails WCAG AA; use gray-500 minimum
- **Don't** use `border-left` greater than 1px as a colored accent on any element
- **Don't** add eyebrows above every section — use them once as a deliberate system element
- **Don't** number sections (01 / 02 / 03) unless the section is genuinely a sequence with ordered steps
- **Don't** animate images on hover
