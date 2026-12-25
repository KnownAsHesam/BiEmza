#!/usr/bin/env node
/* BiEmza — پیش‌نمایش بیلد نهایی (سرور استاتیک با SPA fallback)
   اگر out نباشد، اول بیلد می‌زند. برای تازه‌سازی کامل: node serve.mjs --build
   اگر out با basePath بیلد شده باشد (مثل BASE=/BiEmza/ برای گیت‌هاب‌پیج)،
   خودش پیشوند را از index.html تشخیص می‌دهد و هر دو مسیر را سرو می‌کند. */
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, dirname, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = join(rootDir, 'out');

if (!existsSync(join(dist, 'index.html')) || process.argv.includes('--build')) {
  console.log('out نیست؛ اول بیلد…');
  const b = spawnSync('node', [join(rootDir, 'scripts', 'build.mjs')], { stdio: 'inherit' });
  if (b.status !== 0) process.exit(b.status || 1);
}

/* تشخیص basePath از خودِ index.html (مثلاً href="/BiEmza/_next/...") */
let BASE = '';
try {
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const m = html.match(/(?:href|src)="(\/[^\/"']+)\/(_next\/)/);
  if (m) BASE = m[1];
} catch {}
if (BASE) console.log(`✓ بیلد با basePath=${BASE} — هر دو مسیر سرو می‌شود`);

const PORT = Number(process.env.PORT || 4173);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
  '.splinecode': 'application/octet-stream', '.map': 'application/json',
};

function safeJoin(p) {
  const f = normalize(join(dist, p));
  if (f !== dist && !f.startsWith(dist + sep)) return null; /* جلوگیری از خروج از ریشه */
  return f;
}

function serveFile(res, file, code = 200) {
  res.writeHead(code, { 'content-type': MIME[extname(file).toLowerCase()] || 'application/octet-stream' });
  res.end(readFileSync(file));
}

const server = createServer((req, res) => {
  try {
    let p = decodeURIComponent((req.url || '/').split('?')[0]);
    /* /BiEmza/xxx → xxx (وقتی بیلد با basePath است) */
    if (BASE && (p === BASE || p.startsWith(BASE + '/'))) p = p.slice(BASE.length) || '/';
    if (p.endsWith('/')) p += 'index.html'; /* مسیرهای پوشه‌ای خروجی Next */
    const file = safeJoin(p);
    if (file && existsSync(file) && statSync(file).isFile()) { serveFile(res, file); return; }
    /* fallback: 404.html (صفحهٔ ۴۰۴ خودمان) */
    serveFile(res, join(dist, '404.html'), 404);
  } catch {
    res.writeHead(500); res.end('error');
  }
});
server.listen(PORT, '127.0.0.1', () => {
  console.log(`✓ پیش‌نمایش: http://127.0.0.1:${PORT}/${BASE ? BASE.slice(1) + '/' : ''}`);
});
