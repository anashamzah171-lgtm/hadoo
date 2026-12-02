// Renders the 1200×630 social preview (public/og.png) from the real portrait + profile data.
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {chromium} from '@playwright/test';

const require = createRequire(import.meta.url);
const p = JSON.parse(await fs.readFile('src/data/profile.json', 'utf8'));
const b64 = async (f) => (await fs.readFile(f)).toString('base64');
const plex = require.resolve('@fontsource/ibm-plex-sans-arabic/package.json').replace('package.json', 'files/');
const archivo = require.resolve('@fontsource-variable/archivo/package.json').replace('package.json', 'files/');
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Plex;font-weight:700;src:url(data:font/woff2;base64,${await b64(plex + 'ibm-plex-sans-arabic-arabic-700-normal.woff2')})}
@font-face{font-family:Arch;font-weight:100 900;font-stretch:62% 125%;src:url(data:font/woff2;base64,${await b64(archivo + 'archivo-latin-wdth-normal.woff2')})}
body{margin:0;width:1200px;height:630px;background:#050505;color:#f5f5f5;overflow:hidden;position:relative;font-family:Arch}
.panel{position:absolute;inset:150px 48px 40px;border:1px solid #242424;border-radius:28px;background:radial-gradient(60% 80% at 75% 30%,#181818,transparent 70%),#0b0b0b}
.txt{position:absolute;left:100px;top:230px}
.en{font:800 92px/0.95 Arch;font-stretch:108%;text-transform:uppercase;letter-spacing:-.02em}
.rest{font:600 28px/1.3 Arch;letter-spacing:.05em;text-transform:uppercase;color:#d6d6d6;margin-top:8px}
.ar{font:700 40px/1.4 Plex;margin-top:22px;direction:rtl;text-align:left}
.role{margin-top:18px;font:500 22px Arch;color:#a3a3a3}
img{position:absolute;right:90px;bottom:40px;height:600px;-webkit-mask-image:linear-gradient(#000 75%,transparent)}
</style><div class="panel"></div>
<div class="txt"><div class="en">${p.name.en.split(' ')[0]}</div><div class="rest">${p.name.en.split(' ').slice(1).join(' ')}</div>
<div class="ar">${p.name.ar}</div><div class="role">${p.title.en} · ${p.location.en}</div></div>
<img src="data:image/png;base64,${await b64('public/images/portrait.png')}">`;
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1200, height: 630}});
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({path: 'public/og.png'});
await browser.close();
console.log('Wrote public/og.png');
