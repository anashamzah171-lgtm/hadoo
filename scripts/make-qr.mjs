// Standalone QR codes for the live portfolio (PNG, SVG, branded card). Each output is decoded to verify it.
// Usage: SITE_URL=https://anashamzah171-lgtm.github.io/hadoo/ node scripts/make-qr.mjs <outDir>
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import {PNG} from 'pngjs';
import {chromium} from '@playwright/test';

const require = createRequire(import.meta.url);
const url = process.env.SITE_URL;
const out = process.argv[2] || 'qr';
if (!url || !url.startsWith('https://')) throw new Error('Set SITE_URL to the live HTTPS URL');
await fs.mkdir(out, {recursive: true});
const p = JSON.parse(await fs.readFile('src/data/profile.json', 'utf8'));
const opts = {errorCorrectionLevel: 'Q', margin: 4};

const decode = (buf) => { const img = PNG.sync.read(buf); return jsQR(new Uint8ClampedArray(img.data), img.width, img.height)?.data; };
const check = (name, buf) => { const d = decode(buf); if (d !== url) throw new Error(`${name} decodes to ${d}`); console.log(`✓ ${name} → ${d}`); };

const png = await QRCode.toBuffer(url, {...opts, width: 1200});
await fs.writeFile(`${out}/portfolio-qr.png`, png); check('portfolio-qr.png', png);
const svg = await QRCode.toString(url, {...opts, type: 'svg'});
await fs.writeFile(`${out}/portfolio-qr.svg`, svg);

// Branded card (1080×1350, fits WhatsApp/Instagram/print); QR stays black-on-white with full quiet zone.
const b64 = async (f) => (await fs.readFile(f)).toString('base64');
const plex = require.resolve('@fontsource/ibm-plex-sans-arabic/package.json').replace('package.json', 'files/');
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:P;font-weight:700;src:url(data:font/woff2;base64,${await b64(plex + 'ibm-plex-sans-arabic-arabic-700-normal.woff2')})}
@font-face{font-family:P;font-weight:700;src:url(data:font/woff2;base64,${await b64(plex + 'ibm-plex-sans-arabic-latin-700-normal.woff2')});unicode-range:U+0000-00FF}
@font-face{font-family:P;font-weight:400;src:url(data:font/woff2;base64,${await b64(plex + 'ibm-plex-sans-arabic-latin-400-normal.woff2')});unicode-range:U+0000-00FF}
@font-face{font-family:P;font-weight:400;src:url(data:font/woff2;base64,${await b64(plex + 'ibm-plex-sans-arabic-arabic-400-normal.woff2')})}
body{margin:0;width:1080px;height:1350px;background:#050505;color:#f5f5f5;font-family:P;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.en{font-weight:700;font-size:60px;letter-spacing:-.01em;text-transform:uppercase}
.ar{font-weight:700;font-size:54px;margin-top:6px}
.role{color:#a3a3a3;font-size:30px;margin-top:10px}
.qr{margin:56px 0 40px;background:#fff;padding:28px;border-radius:36px}
.qr img{width:560px;height:560px;display:block}
.cta{font-size:32px;font-weight:700}
.url{color:#a3a3a3;font-size:26px;margin-top:12px;direction:ltr}
</style>
<div class="en">${p.name.en}</div><div class="ar">${p.name.ar}</div>
<div class="role">${p.title.en} · ${p.title.ar}</div>
<div class="qr"><img src="data:image/png;base64,${png.toString('base64')}"></div>
<div class="cta">Scan to view portfolio · امسح لعرض الملف المهني</div>
<div class="url">${url.replace(/^https:\/\//, '')}</div>`;
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1080, height: 1350}});
await page.setContent(html); await page.evaluate(() => document.fonts.ready);
const card = await page.screenshot();
await browser.close();
await fs.writeFile(`${out}/portfolio-qr-card.png`, card); check('portfolio-qr-card.png', card);
