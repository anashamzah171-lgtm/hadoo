// Verifies the generated CV PDFs: A4, single page, embedded fonts, searchable text,
// shaped Arabic, no private data, and (final builds only) a QR code that decodes to the manifest URL.
import fs from 'node:fs';
import {PDFParse} from 'pdf-parse';
import jsQR from 'jsqr';
import {PNG} from 'pngjs';
import QRCode from 'qrcode';

const manifest = JSON.parse(fs.readFileSync('public/cv/manifest.json', 'utf8'));
let failed = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failed++; };

const norm = (s) => s.normalize('NFKC').replace(/\s+/g, '');
const rev = (s) => [...s].reverse().join('');
// pdf.js returns Arabic in visual order with presentation forms; accept logical or visual order.
const hasWord = (text, w) => { const t = norm(text); const n = norm(w); return t.includes(n) || t.includes(rev(n)); };

let priv = null;
try { priv = JSON.parse(fs.readFileSync('private/contact.json', 'utf8')); } catch {}

for (const [lang, file] of Object.entries(manifest.files)) {
  const p = `public/cv/${file}`;
  const buf = fs.readFileSync(p);
  const parser = new PDFParse({data: new Uint8Array(buf)});
  const {text, total} = await parser.getText();
  const raw = buf.toString('latin1');

  check(buf.subarray(0, 5).toString() === '%PDF-', `${file}: valid PDF header`);
  check(total === 1, `${file}: single page (got ${total})`);
  const mb = raw.match(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/);
  check(mb && Math.abs(+mb[1] - 595.28) < 1 && Math.abs(+mb[2] - 841.89) < 1, `${file}: A4 media box (${mb?.[1]} × ${mb?.[2]} pt)`);
  check((raw.match(/\/FontFile2?3?/g) || []).length > 0 && /IBMPlexSansArabic/.test(raw), `${file}: fonts embedded (IBM Plex Sans Arabic subsets)`);
  check(text.replace(/\s/g, '').length > 800, `${file}: searchable text layer (${text.length} chars)`);

  if (lang === 'ar') {
    check(/[ﹰ-﻿ﭐ-﷿]/.test(text), `${file}: Arabic contextual shaping present (presentation forms in text layer)`);
    for (const w of ['محاسب', 'المدينة', 'التسويات', 'البنكية', 'التعليم', 'المهنية', 'المحاسبة']) check(hasWord(text, w), `${file}: contains "${w}"`);
  } else {
    for (const w of ['Abdulhadi Khalil Bakhsh', 'Accountant', 'Namaa Almunawara', 'Al-Otair Contracting Group', '4.63 / 5', 'Feb 2022', 'Dec 2025', 'Sep 2021'])
      check(text.includes(w), `${file}: contains "${w}"`);
  }

  if (priv) {
    const secrets = [priv.dateOfBirth, ...(priv.approvedForPublication ? [] : [priv.email, priv.phone])].filter(Boolean).map(String);
    check(secrets.every((s) => !norm(text).includes(norm(s))), `${file}: no unapproved private data`);
  }
  check(/SMACC|سماك|كامس/.test(text.normalize('NFKC')), `${file}: software listed`);
}

// Pipeline self-test (in memory only, never written into a CV): same settings as generate-cv.mjs.
{
  const probe = 'https://pipeline-selftest.invalid/portfolio/';
  const img = PNG.sync.read(await QRCode.toBuffer(probe, {errorCorrectionLevel: 'M', margin: 4, width: 360}));
  check(jsQR(new Uint8ClampedArray(img.data), img.width, img.height)?.data === probe, 'QR pipeline self-test decodes (quiet zone = 4 modules)');
}

if (manifest.final) {
  const png = PNG.sync.read(fs.readFileSync('public/cv/portfolio-qr.png'));
  const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  check(decoded?.data === manifest.url, `QR decodes to ${manifest.url} (got ${decoded?.data})`);
  check(manifest.url.startsWith('https://'), 'QR URL is HTTPS');
} else {
  check(!fs.existsSync('public/cv/portfolio-qr.png'), 'Draft build: no QR code present (URL not yet verified)');
}

console.log(failed ? `\n${failed} check(s) failed` : '\nAll CV checks passed');
process.exit(failed ? 1 : 0);
