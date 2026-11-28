# DESIGN_SYSTEM.md — ELVOORIQ 2026

## 1. Official Colour Palette

| Token | HEX | Role |
|---|---|---|
| `--color-ink` | `#19171F` | Primary dark background & light-mode typography |
| `--color-ivory` | `#F7F4EF` | Main light-mode page background & dark-mode text |
| `--color-persimmon` | `#E66B4E` | Primary CTA & highlights |
| `--color-plum` | `#33283F` | Secondary dark surfaces & light-mode muted text |
| `--color-lavender` | `#D8CDE8` | Creative accents & dark-mode muted text |
| `--color-sage` | `#A7B8A1` | Supporting accents & positive status indicators |
| `--color-white` | `#FFFFFF` | Light-mode cards & contrast surfaces |

### WCAG 2.2 AA Contrast Rules
- Primary Persimmon (`#E66B4E`) CTAs use **Ink Black (`#19171F`)** text (5.9:1 contrast ratio, passing WCAG AA), never white text.
- `:focus-visible` uses a `2px solid var(--color-persimmon)` outline with `3px` offset.
- `@media (prefers-reduced-motion: reduce)` disables non-essential motion.

## 2. Typography
- **Headings / Display:** `Manrope` (`--font-display`, `--font-serif`)
- **Body / UI:** `Inter` (`--font-sans`)
- **Spacing Scale:** 8px base (`--space-1` = 8px through `--space-12` = 96px) defined in `frontend/src/index.css`.
