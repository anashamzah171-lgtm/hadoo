# Test report — 2026-12-02

Environment: macOS, Node 24.13.1, Next 16 (Turbopack), Playwright Chromium. Site built with `NEXT_PUBLIC_BASE_PATH=/abdulhadi-bakhsh-portfolio` and served from `out/` under that sub-path by `scripts/serve-static.mjs` (gzip enabled, like GitHub Pages).

## Smoothness changes (after feedback that scrolling wasn't smooth)
These had no effect in headless Chromium, which held 60 fps either way, so the change is unconfirmed on real hardware. Removed per-frame costs: the nav's `backdrop-filter` blur became a solid bar, and the 60px `drop-shadow` on the portrait is gone (it was invisible on black). The scroll-linked `animation-timeline: view()` reveal became a one-time IntersectionObserver fade. After the change: 19/19 Playwright tests pass (new test: revealed content becomes visible and stays visible). Lighthouse mobile is still 91, CLS 0.

## Motion upgrade
Added Lenis 1.3.4 inertia scrolling (off under reduced motion). In-page links are handled by our own code, so the URL hash and keyboard focus are kept. Also added: a staggered hero entrance (the portrait only moves, never fades, so LCP isn't delayed), staggered one-time section reveals, a portrait parallax, a scroll progress bar, active-section highlighting in the nav, a swipeable mobile menu, and a View Transitions cross-fade when switching language. Everything animates with transform/opacity only.
Results: **20/20 Playwright tests pass** (new: mobile menu + active section + heading not hidden under the nav). CV checks pass. Lighthouse mobile 91 / 100 / 100 / 63*, TBT 0 ms, CLS 0.002. Desktop 100 / 100 / 100 / 63*.

## Portrait swap (owner request)
Now uses the owner-supplied AI-enhanced image (see ASSETS.md), cropped head-to-hands, in 340/560/751w WebP versions with an exact `sizes` hint. Phones load the 58 KB version. Results: 20/20 Playwright tests pass. Lighthouse mobile 91 (two runs), LCP 3.4 s, CLS 0.002. The social preview was regenerated.

## Scroll feel: Lenis removed (owner feedback: "floaty/laggy")
- Inertia smooth-scrolling (Lenis) removed. The page uses native browser scrolling again, so the trackpad maps 1:1.
- Reveal transitions are now opacity/transform only, and pending items are pre-promoted (`will-change`). Chromium trace at 2× DPR, wheel scrolling: raster time 363 ms → 103 ms (no animations at all: 90 ms).
- Progress bar and parallax are driven by a passive scroll listener, throttled to one rAF per frame. Anchors use native smooth scroll + `scroll-padding-top`, with focus moved on `hashchange`.
- Results: **21/21 Playwright tests pass.** Lighthouse mobile 91 / 100 / 100 / 63*, TBT 0 ms, CLS 0.002. Desktop 100 / 100 / 100 / 63*.

## Playwright (`npm test`): 21 passed, 0 failed
| Test | Result |
|---|---|
| Arabic default, `dir=rtl`, Arabic H1 visible | ✅ |
| Switch to English: `dir=ltr`, English H1, title + image alt updated, no Arabic text visible; persists after reload; switch back persists | ✅ |
| Keyboard: first Tab = skip link, Enter jumps to `#main`; language toggle reachable by Tab, visible focus outline, toggles with Enter | ✅ |
| No horizontal overflow + full-page screenshot, AR & EN × 320 / 390 / 768 / 1280 / 1440 (10 tests) | ✅ (screenshots in `docs/screenshots/`) |
| All images load; no 4xx; every request stays under the sub-path; 6 logos present | ✅ |
| Both CV links return 200 `application/pdf` starting `%PDF-`; download triggers correct filename | ✅ |
| `prefers-reduced-motion: reduce` disables animations | ✅ |
| `out/` has no private files; date of birth and unapproved email/phone appear in no HTML/JS/JSON/CSS; `noindex` meta present | ✅ |
| Paths outside the sub-path return 404 (Pages-like) | ✅ |

Fixed during testing: English hero overflowed by 15px at 320px (giant name), logo strip overlapped at 320/768px, two-column headings collided at 768px.

## CV PDFs (`npm run cv:verify`): all checks passed
Both files: valid PDF, **1 page**, A4 MediaBox (594.96 × 841.92 pt), IBM Plex Sans Arabic subsets embedded (AR: 6 faces, EN: 3), searchable text layer (AR 1,655 chars, EN 2,021 chars), software listed, no date of birth or unapproved contact data.
- Arabic: contextual shaping confirmed (Arabic presentation forms in the text layer). Words found: محاسب، المدينة، التسويات، البنكية، التعليم، المهنية، المحاسبة. Visual render checked: correct joining, RTL order, and `4.63 / 5` kept as an LTR run.
- English: name, role, both employers, `4.63 / 5`, and dates Feb 2022 / Dec 2025 / Sep 2021 found.
- QR: the pipeline self-test (in memory, margin = 4 modules) decodes correctly with jsQR. **Draft build, so no QR is embedded**, because no live URL has been verified.
- Known limitation: pdf.js extracts Arabic in visual order, and in "الخبرات" it swaps one letter pair (`اتربخلا`). This is a pdf.js extraction quirk; the rendered glyphs are correct. Search behaviour may differ between PDF viewers.

## Lighthouse 12.8.2 (local production build, Arabic default page)
| Profile | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Mobile (simulated slow 4G, 3 runs) | **91 / 91 / 91** | 100 | 100 | 63* |
| Desktop | **100** | 100 | 100 | 63* |

Mobile: FCP 2.0 s, LCP 3.4 s (portrait), TBT 10 ms, CLS 0.03. Desktop: LCP 0.7 s, CLS 0.003.
\*SEO fails only `is-crawlable`, because `noindex` is intentional until publication is approved. It should score 100 once `ALLOW_INDEXING=true`, but that has not been measured.
Reports: `docs/lighthouse/mobile.report.html`, `docs/lighthouse/desktop.report.html`.

Measured on localhost, not on GitHub Pages. Re-measure after deployment.

## Not tested / pending
- Live GitHub Pages deployment and final QR (needs owner approval and the real URL).
- Contact publication (`approvedForPublication` is `false`).
- Real screen readers (only the accessibility tree and Lighthouse were checked).
