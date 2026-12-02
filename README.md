# Abdulhadi Khalil Bakhsh — bilingual portfolio

Static Next.js 16 + TypeScript + Tailwind v4 site with Arabic (default, RTL) and English (LTR). Both languages are in the static HTML. A tiny head script restores the saved language before first paint, so there's no flash. Exports to `out/` for GitHub Pages.

Content comes only from `src/data/profile.json`. The design follows `references/main-design-reference.jpeg`; see `DESIGN.md`. Asset provenance is in `ASSETS.md`.

## Commands
| Command | What it does |
|---|---|
| `npm install && npx playwright install chromium` | Install dependencies and the test browser (Node 22+) |
| `npm run dev` | Dev server at http://localhost:3000 |
| `npm run build:pages && npm run preview` | Production export served under the Pages sub-path: http://localhost:4173/abdulhadi-bakhsh-portfolio/ |
| `npm run cv` | Draft CVs (AR + EN, A4, one page, no QR) → `public/cv/` |
| `SITE_URL=https://<user>.github.io/<repo>/ npm run cv` | **Final** CVs with a QR code, only after that URL is live and verified. The QR is decoded before it is embedded |
| `npm run cv:verify` | Checks the PDFs: A4, one page, embedded fonts, searchable text, Arabic shaping, no private data, QR decode |
| `npm test` | Playwright: builds with the sub-path, serves it, runs all browser tests, writes `docs/screenshots/` |
| `node scripts/generate-og.mjs` | Regenerates `public/og.png` |
| `npm run contact:sync` | Copies email and phone (never date of birth) from `private/contact.json` into the site, **only** if `approvedForPublication` is `true` |

## Publishing checklist (nothing has been published)
1. Owner approves the content, portrait, logos and PDFs.
2. Optional: set `approvedForPublication: true` in `private/contact.json`, run `npm run contact:sync`, then `npm run cv`.
3. Create a **public** GitHub repo (free Pages needs a public repo on GitHub Free), e.g. `abdulhadi-bakhsh-portfolio`. Push. `private/` and `references/` are git-ignored, but review `git status` before the first commit anyway.
4. Settings → Pages → Source: **GitHub Actions**. Run **Deploy approved portfolio** manually. The base path comes from the repo name automatically.
5. Open the live URL and check it. Then run `SITE_URL=<live URL> npm run cv` and `npm run cv:verify`, commit the final PDFs, and run the workflow again.
6. Search indexing is off (`noindex`). To enable it, set repository variable `ALLOW_INDEXING=true` and redeploy.

For a `<user>.github.io` repo or a custom domain the base path is empty. The workflow handles that via `configure-pages`.
