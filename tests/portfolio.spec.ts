import {test, expect, type Page} from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import {BASE_PATH} from '../playwright.config';

const AR_NAME = 'عبدالهادي خليل بخش';
const EN_NAME = 'Abdulhadi Khalil Bakhsh';
const WIDTHS = [320, 390, 768, 1280, 1440];

async function toEnglish(page: Page) {
  await page.getByRole('button', {name: 'English'}).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
}

test('Arabic is the default, RTL', async ({page}) => {
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.getByRole('heading', {level: 1, name: AR_NAME})).toBeVisible();
  await expect(page.getByRole('button', {name: 'English'})).toBeVisible();
});

test('language switching is complete and persists', async ({page}) => {
  await page.goto('./');
  await toEnglish(page);
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('heading', {level: 1, name: EN_NAME})).toBeVisible();
  await expect(page).toHaveTitle(/Abdulhadi Khalil Bakhsh/);
  await expect(page.locator('.hero-portrait img')).toHaveAttribute('alt', `Portrait of ${EN_NAME}`);
  // No Arabic-only content visible in English mode
  expect(await page.locator('.i-ar:visible').count()).toBe(0);

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('heading', {level: 1, name: EN_NAME})).toBeVisible();

  await page.getByRole('button', {name: 'العربية'}).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  expect(await page.locator('.i-en:visible').count()).toBe(0);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
});

test('keyboard: skip link first, toggle works with Enter, focus visible', async ({page}) => {
  await page.goto('./');
  await page.keyboard.press('Tab');
  const skip = page.locator('.skip');
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);

  await page.goto('./');
  const toggle = page.getByRole('button', {name: 'English'});
  for (let i = 0; i < 20 && !(await toggle.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(toggle).toBeFocused();
  const outline = await toggle.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe('none');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

for (const lang of ['ar', 'en'] as const) {
  for (const width of WIDTHS) {
    test(`layout ${lang} @ ${width}px: no horizontal overflow + screenshot`, async ({page}) => {
      await page.setViewportSize({width, height: 900});
      await page.emulateMedia({reducedMotion: 'reduce'});
      await page.goto('./');
      if (lang === 'en') await toEnglish(page);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      await expect(page.getByRole('heading', {level: 1})).toBeVisible();
      await page.screenshot({path: `docs/screenshots/${lang}-${width}.png`, fullPage: true});
    });
  }
}

test('all images and assets load from the sub-path', async ({page}) => {
  const failures: string[] = [];
  const outside: string[] = [];
  page.on('response', (r) => { if (r.status() >= 400) failures.push(`${r.status()} ${r.url()}`); });
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.hostname === 'localhost' && !u.pathname.startsWith(BASE_PATH + '/')) outside.push(u.pathname);
  });
  await page.goto('./');
  // Load lazy images
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
  });
  await page.waitForLoadState('networkidle');
  const broken = await page.$$eval('img', (imgs) => imgs.filter((i) => !(i.complete && i.naturalWidth > 0) && i.offsetParent !== null).map((i) => i.src));
  expect(broken).toEqual([]);
  expect(failures).toEqual([]);
  expect(outside).toEqual([]);
  // Expected logos present (Taqaddam intentionally has no logo)
  for (const id of ['atai', 'namaa', 'al-otair', 'tvtc', 'excel', 'odoo', 'smacc']) {
    expect(await page.locator(`img[src$="/images/logos/${id}.webp"]`).count()).toBeGreaterThan(0);
  }
});

test('CV downloads are real PDFs', async ({page, request}) => {
  await page.goto('./');
  const links = page.locator('a.cv-card[download]');
  await expect(links).toHaveCount(2);
  for (const href of await links.evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))) {
    const res = await request.get(href);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/pdf');
    expect((await res.body()).subarray(0, 5).toString()).toBe('%PDF-');
  }
  const [download] = await Promise.all([page.waitForEvent('download'), links.first().click()]);
  expect(download.suggestedFilename()).toMatch(/Abdulhadi-Bakhsh-CV-(AR|EN)\.pdf/);
});

test('reduced motion disables animations', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('./');
  expect(await page.locator('.hero-copy').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
});

test('no private data and no indexing in build output', async () => {
  const out = path.resolve('out');
  const files: string[] = [];
  const walk = (d: string) => fs.readdirSync(d, {withFileTypes: true}).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : files.push(path.join(d, e.name))));
  walk(out);
  expect(files.some((f) => /contact\.json$|private/.test(path.relative(out, f)))).toBe(false);

  const privPath = path.resolve('private/contact.json');
  if (fs.existsSync(privPath)) {
    const priv = JSON.parse(fs.readFileSync(privPath, 'utf8'));
    const secrets = [priv.dateOfBirth, ...(priv.approvedForPublication ? [] : [priv.email, priv.phone])].filter(Boolean).map(String);
    for (const f of files.filter((f) => /\.(html|txt|js|json|css)$/.test(f))) {
      const text = fs.readFileSync(f, 'utf8');
      for (const s of secrets) expect(text.includes(s), `private value leaked into ${path.relative(out, f)}`).toBe(false);
    }
  }
  const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  if (process.env.NEXT_PUBLIC_ALLOW_INDEXING !== 'true') expect(html).toMatch(/<meta name="robots" content="noindex, nofollow"/);
});

test('root outside the sub-path is not served (Pages-like)', async ({request}) => {
  const res = await request.get(`http://localhost:4173/_next/does-not-exist`);
  expect(res.status()).toBe(404);
});

test('scroll reveal: content becomes visible once and stays visible', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('./');
  await expect(page.locator('html')).toHaveClass(/\bjs\b/);
  const block = page.locator('#contact .sec-head');
  await block.scrollIntoViewIfNeeded();
  await expect(block).toHaveClass(/\bin\b/);
  await expect.poll(() => block.evaluate((el) => +getComputedStyle(el).opacity)).toBe(1);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(block).toHaveClass(/\bin\b/); // no re-hiding when scrolling back up
});

test('mobile menu is reachable and nav highlights the current section', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('./');
  const link = page.locator('.nav-links a[href="#education"]');
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/#education$/);
  await expect(link).toHaveClass(/\bactive\b/, {timeout: 5000});
  // Section heading is not hidden under the sticky nav
  const navBottom = await page.locator('.nav').evaluate((n) => n.getBoundingClientRect().bottom);
  const headTop = await page.locator('#edu-h').evaluate((h) => h.getBoundingClientRect().top);
  expect(headTop).toBeGreaterThan(navBottom);
});

test('approved contact details are shown with working links; date of birth never is', async ({page}) => {
  const pub = JSON.parse(fs.readFileSync('src/data/contact.public.json', 'utf8'));
  await page.goto('./#contact');
  if (!pub.approved) {
    await expect(page.locator('#contact a[href^="mailto:"]')).toHaveCount(0);
    return;
  }
  await expect(page.locator(`#contact a[href="mailto:${pub.email}"]`)).toBeVisible();
  await expect(page.locator(`#contact a[href="tel:${pub.phone.replace(/\s/g, '')}"]`)).toBeVisible();
  const priv = fs.existsSync('private/contact.json') ? JSON.parse(fs.readFileSync('private/contact.json', 'utf8')) : {};
  if (priv.dateOfBirth) expect(await page.content()).not.toContain(priv.dateOfBirth);
});

test('custom bilingual 404 page links back home', async ({page}) => {
  const res = await page.goto('./this-page-does-not-exist/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', {name: 'الصفحة غير موجودة'})).toBeVisible();
  await page.getByRole('link', {name: 'العودة إلى الصفحة الرئيسية'}).click();
  await expect(page.getByRole('heading', {level: 1, name: 'عبدالهادي خليل بخش'})).toBeVisible();
});

test('hero CV button downloads the CV in the active language', async ({page}) => {
  await page.goto('./');
  let [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.ctas a[download]:visible').click()]);
  expect(dl.suggestedFilename()).toBe('Abdulhadi-Bakhsh-CV-AR.pdf');
  await page.getByRole('button', {name: 'English'}).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.waitForTimeout(600); // let the 0.38s language cross-fade (View Transition) finish
  [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.ctas a[download]:visible').click()]);
  expect(dl.suggestedFilename()).toBe('Abdulhadi-Bakhsh-CV-EN.pdf');
});

test('structured data (schema.org Person) is valid and has no date of birth', async ({page}) => {
  await page.goto('./');
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() || '{}');
  expect(ld['@type']).toBe('Person');
  expect(ld.name).toBe('Abdulhadi Khalil Bakhsh');
  expect(ld.birthDate).toBeUndefined();
});

test('accounting skills grid has no empty cells at desktop width', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('./');
  const cols = await page.locator('.expertise:visible').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  const items = await page.locator('.expertise:visible > li').count();
  expect(items % cols).toBe(0);
});

test('career chart matches the profile data (desktop)', async ({page}) => {
  const profile = JSON.parse(fs.readFileSync('src/data/profile.json', 'utf8'));
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('./');
  const bars = page.locator('.career-bars > li:not(.milestone)');
  await expect(bars).toHaveCount(profile.experience.length);
  await expect(page.locator('.career-bars > li.current')).toHaveCount(profile.experience.filter((e: {end: string | null}) => !e.end).length);
  // Newest role is drawn highest; no future years on the axis
  const tops = await bars.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
  expect([...tops].sort((a, b) => a - b)).toEqual(tops);
  const years = (await page.locator('.career-axis li').allTextContents()).map(Number);
  expect(Math.max(...years)).toBeLessThanOrEqual(new Date().getFullYear());
  // Each skill has an icon
  await expect(page.locator('.expertise:visible .skill-icon')).toHaveCount(profile.skills.en.length);
});

for (const width of [1024, 1280, 1366, 1440, 1920]) {
  test(`hero name is not covered by the portrait (en, ${width}px)`, async ({page}) => {
    await page.setViewportSize({width, height: 860});
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.goto('./');
    await page.getByRole('button', {name: 'English'}).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.waitForTimeout(500);
    const covered = await page.evaluate(async () => {
      await document.fonts.ready;
      const name = document.querySelector('.hero-name .giant .i-en')!.getBoundingClientRect();
      const img = document.querySelector<HTMLImageElement>('.hero-portrait img')!;
      const box = img.getBoundingClientRect();
      const c = document.createElement('canvas'); c.width = box.width; c.height = box.height;
      const ctx = c.getContext('2d')!; const im = new Image(); im.src = img.currentSrc; await im.decode();
      const s = Math.min(box.width / im.naturalWidth, box.height / im.naturalHeight);
      const dw = im.naturalWidth * s, dh = im.naturalHeight * s;
      ctx.drawImage(im, (box.width - dw) / 2, box.height - dh, dw, dh);
      const y0 = Math.max(0, Math.floor(name.top - box.top)), y1 = Math.min(Math.floor(box.height) - 1, Math.ceil(name.bottom - box.top));
      if (y1 <= y0) return 0;
      const W = Math.floor(box.width), d = ctx.getImageData(0, y0, W, y1 - y0).data;
      let edge = Infinity;
      for (let y = 0; y < y1 - y0; y += 2) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { edge = Math.min(edge, x); break; }
      return Math.max(0, name.right - (box.left + edge));
    });
    expect(covered).toBeLessThanOrEqual(0);
  });
}

test.describe('phone', () => {
  test.use({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true});

  test('quick-contact bar: hidden on hero, shown mid-page, hidden at Contact', async ({page}) => {
    const pub = JSON.parse(fs.readFileSync('src/data/contact.public.json', 'utf8'));
    await page.goto('./');
    const bar = page.locator('.quickbar');
    await expect(bar).toBeHidden();
    await page.locator('#experience').scrollIntoViewIfNeeded();
    await expect(bar).toBeVisible();
    if (pub.approved) {
      await expect(bar.locator(`a[href="tel:${pub.phone.replace(/\s/g, '')}"]`)).toBeVisible();
      await expect(bar.locator(`a[href="mailto:${pub.email}"]`)).toBeVisible();
    }
    await expect(bar.locator('a[download]:visible')).toHaveAttribute('href', /CV-AR\.pdf$/);
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await expect(bar).toBeHidden();
  });

  test('tap targets in the header, menu and footer are at least 44px', async ({page}) => {
    await page.goto('./');
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.nav a, .nav button, .footer a')]
        .filter((e) => e.offsetParent)
        .map((e) => ({t: e.textContent?.trim(), r: e.getBoundingClientRect()}))
        .filter((x) => x.r.height < 44 || x.r.width < 44)
        .map((x) => `${x.t} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`));
    expect(small).toEqual([]);
  });
});

test('light mode: toggles, persists across reloads, and switches back', async ({page}) => {
  await page.goto('./');
  const toggle = page.getByRole('button', {name: 'الوضع الفاتح'});
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(500);
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(lightBg).not.toBe(darkBg);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f6f5f2');
  await page.getByRole('button', {name: 'الوضع الفاتح'}).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'light');
});

test('languages are listed without proficiency levels', async ({page}) => {
  await page.goto('./');
  const ar = (await page.locator('.langs:visible').innerText()).replace(/\s+/g, ' ').trim();
  expect(ar).toBe('العربية الإنجليزية الأوردو');
  await page.getByRole('button', {name: 'English'}).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.waitForTimeout(500);
  const en = (await page.locator('.langs:visible').innerText()).replace(/\s+/g, ' ').trim();
  expect(en).toBe('Arabic English Urdu');
});
