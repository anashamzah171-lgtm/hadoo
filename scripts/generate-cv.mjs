// Generates searchable, ATS-friendly A4 CVs (Arabic + English) from src/data/profile.json.
//   Draft (no QR):  npm run cv
//   Final (QR):     SITE_URL=https://<user>.github.io/<repo>/ npm run cv   — only after the URL is live and verified
// Contact details are included only if src/data/contact.public.json is approved (see scripts/sync-contact.mjs).
// Date of birth is never read or printed.
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {chromium} from '@playwright/test';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import {PNG} from 'pngjs';

const require = createRequire(import.meta.url);
const root = new URL('../', import.meta.url);
const p = JSON.parse(await fs.readFile(new URL('src/data/profile.json', root), 'utf8'));
const contact = JSON.parse(await fs.readFile(new URL('src/data/contact.public.json', root), 'utf8'));

/* ---------- QR (final only) ---------- */
const url = process.env.SITE_URL || '';
if (url && (!/^https:\/\//.test(url) || /localhost|GITHUB_USERNAME|YOUR-USER|example\.com/i.test(url))) {
  throw new Error('SITE_URL must be the confirmed, live HTTPS portfolio URL.');
}
let qrDataUrl = '';
if (url) {
  const png = await QRCode.toBuffer(url, {errorCorrectionLevel: 'M', margin: 4, width: 360}); // margin 4 = full quiet zone
  const img = PNG.sync.read(png);
  const decoded = jsQR(new Uint8ClampedArray(img.data), img.width, img.height);
  if (!decoded || decoded.data !== url) throw new Error(`QR self-check failed: decoded "${decoded?.data}"`);
  await fs.writeFile(new URL('public/cv/portfolio-qr.png', root), png);
  qrDataUrl = 'data:image/png;base64,' + png.toString('base64');
  console.log('QR verified — decodes to', decoded.data);
}

/* ---------- fonts (embedded) ---------- */
const fontDir = require.resolve('@fontsource/ibm-plex-sans-arabic/package.json').replace('package.json', 'files/');
const face = async (subset, weight, range) => {
  const b64 = (await fs.readFile(`${fontDir}ibm-plex-sans-arabic-${subset}-${weight}-normal.woff2`)).toString('base64');
  return `@font-face{font-family:"Plex Arabic";font-weight:${weight};src:url(data:font/woff2;base64,${b64}) format("woff2");unicode-range:${range}}`;
};
const AR_RANGE = 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC';
const LAT_RANGE = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const fontCss = (await Promise.all([400, 600, 700].flatMap((w) => [face('arabic', w, AR_RANGE), face('latin', w, LAT_RANGE)]))).join('');

/* ---------- content ---------- */
const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
};
const my = (iso, l) => { const [y, m] = iso.split('-').map(Number); return `${MONTHS[l][m - 1]} ${y}`; };
const esc = (x) => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const list = (a) => '<ul>' + a.map((x) => `<li>${esc(x)}</li>`).join('') + '</ul>';

function html(l) {
  const t = (ar, en) => (l === 'ar' ? ar : en);
  const e = p.education;
  const contactBits = [
    esc(p.location[l]),
    contact.approved && contact.email ? `<bdi dir="ltr">${esc(contact.email)}</bdi>` : '',
    contact.approved && contact.phone ? `<bdi dir="ltr">${esc(contact.phone)}</bdi>` : '',
  ].filter(Boolean);
  return `<!doctype html><html lang="${l}" dir="${t('rtl', 'ltr')}"><head><meta charset="utf-8"><title>${esc(p.name[l])} — CV</title>
<style>${fontCss}
@page{size:A4;margin:12mm 14mm 11mm}
*{box-sizing:border-box}
body{margin:0;font-family:"Plex Arabic",sans-serif;color:#1a1a1a;font-size:9.6pt;line-height:${t('1.55', '1.42')}}
header{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding-bottom:8px;border-bottom:2px solid #111}
h1{margin:0;font-size:22pt;line-height:1.2;font-weight:700;letter-spacing:${t('0', '-.01em')}}
.title{margin:2px 0 0;font-size:12pt;font-weight:600;color:#333}
.contact{margin:3px 0 0;color:#444;font-size:9.5pt}
.qr{text-align:center;font-size:7.5pt;color:#444}
.qr img{width:22mm;height:22mm;display:block}
.nowrap{white-space:nowrap}
h2{margin:10px 0 4px;font-size:10.6pt;font-weight:700;text-transform:${t('none', 'uppercase')};letter-spacing:${t('0', '.04em')};border-bottom:1px solid #bbb;padding-bottom:2px}
h3{margin:0;font-size:10.5pt;font-weight:700}
p{margin:0}
.job{break-inside:avoid;margin-bottom:5px}
.job-head{display:flex;justify-content:space-between;gap:12px}
.dates{color:#444;white-space:nowrap}
.org{color:#333;font-weight:600}
ul{margin:2px 0 0;padding-inline-start:16px}
li{margin:1px 0}
.inline{margin:0}
</style></head><body>
<header><div>
<h1>${esc(p.name[l])}</h1>
<p class="title">${esc(p.title[l])}</p>
<p class="contact">${contactBits.join(' &nbsp;|&nbsp; ')}</p>
<p class="contact">${[`${t('الجنسية', 'Nationality')}: ${esc(p.nationality[l])}`, url ? `${t('الموقع الشخصي', 'Portfolio')}: <bdi dir="ltr" class="nowrap">${esc(url.replace(/^https:\/\//, ''))}</bdi>` : ''].filter(Boolean).join(' &nbsp;|&nbsp; ')}</p>
</div>${qrDataUrl ? `<div class="qr"><img src="${qrDataUrl}" alt="QR code: ${esc(url)}"></div>` : ''}</header>

<h2>${t('النبذة المهنية', 'Professional Summary')}</h2>
<p>${esc(p.summary[l])}</p>

<h2>${t('الهدف الوظيفي', 'Career Objective')}</h2>
<p>${esc(p.objective[l])}</p>

<h2>${t('الخبرات المهنية', 'Work Experience')}</h2>
${p.experience.map((x) => `<div class="job"><div class="job-head"><h3>${esc(x.role[l])}</h3><span class="dates">${my(x.start, l)} – ${x.end ? my(x.end, l) : t('حتى الآن', 'Present')}</span></div>
<p class="org">${esc(x.company[l])}</p>${list(x.duties[l])}</div>`).join('')}

<h2>${t('التعليم', 'Education')}</h2>
<div class="job"><div class="job-head"><h3>${esc(e.degree[l])}</h3><span class="dates">${e.year}</span></div>
<p class="org">${esc(e.institution[l])}</p>
<p>${t('المعدل', 'GPA')}: <bdi dir="ltr">${esc(e.gpa)}</bdi> — ${t('التقدير', 'Grade')}: ${esc(e.grade[l])}</p></div>

<h2>${t('المهارات المحاسبية', 'Accounting Skills')}</h2>
<p class="inline">${p.skills[l].map(esc).join(' • ')}</p>

<h2>${t('معلومات إضافية', 'Additional Information')}</h2>
<p class="inline"><strong>${t('البرامج والأنظمة', 'Software')}:</strong> ${p.software.map((x) => esc(x[l])).join(' • ')}</p>
<p class="inline"><strong>${t('المهارات الشخصية', 'Personal Skills')}:</strong> ${p.soft[l].map(esc).join(' • ')}</p>
<p class="inline"><strong>${t('اللغات', 'Languages')}:</strong> ${p.languages[l].map(esc).join(' • ')}</p>
</body></html>`;
}

/* ---------- render ---------- */
await fs.mkdir(new URL('public/cv', root), {recursive: true});
const files = {ar: 'Abdulhadi-Bakhsh-CV-AR.pdf', en: 'Abdulhadi-Bakhsh-CV-EN.pdf'};
const browser = await chromium.launch();
for (const l of ['ar', 'en']) {
  const page = await browser.newPage();
  await page.setContent(html(l), {waitUntil: 'load'});
  await page.evaluate(() => document.fonts.ready);
  const missing = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'error').length);
  if (missing) throw new Error(`${missing} embedded font faces failed to load`);
  await page.pdf({path: new URL(`public/cv/${files[l]}`, root).pathname, format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true});
  await page.close();
  console.log('Wrote public/cv/' + files[l]);
}
await browser.close();

if (!url) await fs.rm(new URL('public/cv/portfolio-qr.png', root), {force: true});
await fs.writeFile(
  new URL('public/cv/manifest.json', root),
  JSON.stringify({generatedAt: new Date().toISOString(), final: Boolean(url), url: url || null, files}, null, 2) + '\n',
);
console.log(url ? 'Final CVs generated with verified QR.' : 'Draft CVs generated (no QR — SITE_URL not set).');
