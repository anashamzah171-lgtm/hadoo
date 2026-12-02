# Design system — extracted from `references/main-design-reference.jpeg`

The reference (dark editorial personal portfolio, 1600×1200 Dribbble-style shot) is authoritative. Starter CSS was discarded.

## Visual language
- **Mood:** monochrome, near-black canvas, high-contrast white display type, quiet grey body copy. No accent colour in the reference; we keep it monochrome. The only warm tone on the page comes from the portrait itself (gold bisht trim).
- **Structure lines:** thin 1px vertical/horizontal hairlines (#1c1c1c) frame the canvas, plus a large rounded panel (radius ≈ 28px, 1px #242424 border) that holds the hero.
- **Panels/cards:** #0f0f0f to #121212 surfaces, 1px #1f1f1f border, radius 14–16px, generous padding (24–28px).

## Palette (tokens in `globals.css`)
| Token | Value | Use |
|---|---|---|
| `--bg` | `#050505` | page canvas |
| `--panel` | `#0e0e0e` | hero panel / sections |
| `--card` | `#121212` | experience & education cards |
| `--line` | `#1f1f1f` | hairlines, card borders |
| `--line-strong` | `#2c2c2c` | heading underline bars, circles |
| `--fg` | `#f5f5f5` | headings |
| `--muted` | `#a3a3a3` | body copy (AA on `--bg`: 8.3:1) |
| `--dim` | `#8a8a8a` | meta lines (AA: 5.9:1) |

## Typography
- **Display (Latin):** Archivo variable (self-hosted), weight 700–800, width ~100–112, uppercase, tight leading (0.9 for the giant name, 1.15 for H2). Mirrors the bold grotesk caps of "MERON" / "JOURNEY THROUGH EXPERIENCE".
- **Arabic:** IBM Plex Sans Arabic 400/500/700 (self-hosted). Arabic is never uppercased or letter-spaced; leading is opened to 1.25–1.9 for diacritics.
- **Eyebrow:** small caps label (13px, tracking 0.06em) preceded by a small feather/quill glyph, as in the reference ("✒ EXPERIENCE").
- **Heading underline:** 104×3px grey bar under each H2.

## Composition
1. **Hero:** large rounded panel; the portrait cutout sits on the panel centre-line and **breaks out above the panel's top edge**. The first name is set giant and runs *under* the portrait (portrait has higher z-index). Greeting line ("Hello, I'm 👋") above the name; short intro paragraph below. The portrait's lower body fades into the panel with a bottom gradient mask.
2. **Logo strip:** a row of monochrome logos along the bottom of the hero panel (logos rendered greyscale/inverted via CSS so the white JPEG backgrounds vanish on black; files themselves untouched apart from trimming).
3. **Experience:** two columns — eyebrow + two-line uppercase heading + bar on one side; stacked cards on the other, each with a numbered outline circle (most recent = highest number), uppercase role, company, date line, then description.
4. **Education:** eyebrow, heading, bar, then rows with a circular outline icon, institution (caps), degree, years.
5. Remaining sections reuse the same panel/card grammar.

## Portrait treatment
- **In use (owner's choice, 2026-12-02):** AI-enhanced full-length image supplied by the owner, cropped from head to just below the hands, so the face sits large in the frame as in the reference. A bottom gradient mask fades it into the panel. See ASSETS.md for provenance and the AI-editing disclosure.
- **Standby:** a faithful, segmentation-only cutout of `references/original-portrait.webp` is kept in `references/faithful-cutout/`.

## Responsive adaptation
- ≥1024px: reference composition (text start-side, portrait centre/end, breaking out of the panel).
- 768–1023px: portrait narrower; name scales via `clamp()`.
- <768px: single column — greeting, name, portrait (still overlapping the panel edge), intro, CTAs; logo strip wraps to a 3-column grid; experience heading stacks above cards.
- RTL mirrors all of the above with logical properties (`inset-inline-*`, `padding-inline-*`, `text-align: start`).

## Motion
- Hero fade-up on load and gentle section reveal using CSS scroll-driven animation, only under `prefers-reduced-motion: no-preference` and `@supports (animation-timeline: view())`.
