# Asset inventory and provenance

All files below were supplied by the owner in the starter folder on 2026-12-02. No assets were downloaded from the internet by the build. Logos are shown unaltered except for trimming of white margins and resizing (WebP, max 240 px). The Excel image also had a light-grey "transparency checkerboard" baked into the JPEG; those pixels were replaced with white. The original files are kept in `references/logo-originals/` (git-ignored).

| Asset | File in build | Source / provenance | Status |
|---|---|---|---|
| Design reference | — (`references/main-design-reference.jpeg`, git-ignored) | Supplied by owner (renamed from long hashed filename) | Used to derive DESIGN.md |
| Portrait (original) | — (`references/original-portrait.webp`, git-ignored) | Supplied by owner | Source of cutout |
| **Portrait in use** | `public/images/portrait.webp` (751×1260), `portrait-340.webp`, `portrait.png` | Owner-supplied `رجل سعودي بالثوب والبشت الفاخر.png` (Downloads, 2026-12-02 21:39), copied to `references/portrait-ai-enhanced-v2.png`. Cropped head-to-hands, resized only | ⚠️ **Used at the owner's explicit request (2026-12-02). AI-generated/enhanced:** face retouched (smoother skin, sharper features); full-length body and gold-trimmed bisht generated. Same person, but not an unedited photograph |
| Faithful cutout (standby) | — (`references/faithful-cutout/`, git-ignored) | Segmentation-only mask of the original photo (rembg `u2net_human_seg`): no generative fill, no face edits | Kept for a one-step swap back: copy the three files into `public/images/` and set `width={507} height={698}` / `aspect-ratio: 507 / 698` |
| AI-edited cutout v1 (rejected) | — (`references/portrait-cutout-ai-edited.png`, git-ignored) | Supplied by owner earlier | Not used |
| Namaa Almunawara logo | `public/images/logos/namaa.webp` | Owner-supplied JPEG; matches wordmark "نماء المنورة / namaa almunawara". Listed source: wasmenia.com | ✅ Used (source URL not independently re-downloaded) |
| Al-Otair logo | `public/images/logos/al-otair.webp` | Owner-supplied JPEG. Listed source: alotairgroup.com | ⚠️ Used, **please confirm**: the logo reads "العطير **للتجارة**" (trading), while the profile says "مجموعة العطير **للمقاولات**" (contracting group) |
| TVTC logo | `public/images/logos/tvtc.webp` | Owner-supplied JPEG; matches "المؤسسة العامة للتدريب التقني والمهني / Technical and Vocational Training Corporation". Used for Technical College in Madinah (a TVTC college) | ✅ Used |
| Microsoft Excel icon | `public/images/logos/excel.webp` | Owner-supplied JPEG | ✅ Used |
| Odoo logo | `public/images/logos/odoo.webp` | Owner-supplied JPEG | ✅ Used |
| SMACC logo | `public/images/logos/smacc.webp` | Owner-supplied JPEG | ✅ Used |
| Arabian Thermal Aire Industries (ATAI) logo | `public/images/logos/atai.webp` | Owner-supplied `1718837487514.jpeg` (200×200, Downloads, 2026-12-02), original kept in `references/logo-originals/atai.jpeg`. English company name chosen by the owner, matching a supplier-directory listing (projectsuppliers.net/en/company/631) | ✅ Used. A second file, `شعار ATAi بخريطة السعودية الخضراء.png` (1254 px), was **not** used: it appears to be an AI-redrawn version with altered letterforms/shading |
| Taqaddam | — | No logo supplied, official source unknown | Neutral text tile ("ت" / "T"); no logo shown |
| Favicon | `public/favicon.svg` | Created: "AB" monogram in the site palette | ✅ |
| Social preview | `public/og.png` (1200×630) | Rendered by `scripts/generate-og.mjs` from the portrait in use + profile data | ✅ |
| Fonts | bundled in `_next/static/media` | IBM Plex Sans Arabic (@fontsource, OFL-1.1); Archivo variable (@fontsource-variable, OFL-1.1), subset to Basic Latin, `src/fonts/archivo-subset.woff2` | ✅ Self-hosted, also embedded in CV PDFs (Plex) |

Trademark note: logos identify employers, the college and software actually listed in `profile.json`; they do not imply endorsement.
