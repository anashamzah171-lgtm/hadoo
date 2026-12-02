// Serves ./out under a GitHub-Pages-style sub-path, e.g. http://localhost:4173/abdulhadi-bakhsh-portfolio/
// Usage: BASE_PATH=/abdulhadi-bakhsh-portfolio PORT=4173 node scripts/serve-static.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve('out');
const basePath = (process.env.BASE_PATH || '').replace(/\/$/, '');
const port = Number(process.env.PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8',
};

http.createServer((req, res) => {
  let url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (basePath && url === '/') { res.writeHead(302, {location: basePath + '/'}); return res.end(); }
  if (basePath) {
    if (!url.startsWith(basePath + '/') && url !== basePath) { res.writeHead(404); return res.end('Not found (outside base path)'); }
    url = url.slice(basePath.length) || '/';
  }
  let file = path.join(root, url);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) {
    // Like GitHub Pages: unknown paths get the site's 404.html with status 404
    const nf = path.join(root, '404.html');
    res.writeHead(404, {'content-type': 'text/html; charset=utf-8'});
    return fs.existsSync(nf) ? fs.createReadStream(nf).pipe(res) : res.end('Not found');
  }
  const type = types[path.extname(file)] || 'application/octet-stream';
  // gzip text assets like GitHub Pages does, so local Lighthouse numbers are realistic
  if (/text|javascript|json|svg/.test(type) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    res.writeHead(200, {'content-type': type, 'content-encoding': 'gzip', vary: 'accept-encoding'});
    return fs.createReadStream(file).pipe(zlib.createGzip()).pipe(res);
  }
  res.writeHead(200, {'content-type': type});
  fs.createReadStream(file).pipe(res);
}).listen(port, () => console.log(`Serving ${root} at http://localhost:${port}${basePath}/`));
