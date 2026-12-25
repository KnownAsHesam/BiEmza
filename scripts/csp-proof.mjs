#!/usr/bin/env node
/* اثبات تجربی ریشهٔ «صفحهٔ خالی سیاه» در اپ اندروید بی‌امضا
   ─────────────────────────────────────────────────────────
   شبیه‌سازی دقیق رفتار تاوری: تاوری وقتی CSP در کانفیگ ست باشد، همان را
   به‌شکل <meta http-equiv="Content-Security-Policy"> داخل <head> تزریق می‌کند.
   این اسکریپت دو نسخهٔ out/ با CSP قدیم و جدید می‌سازد و با مرورگر واقعی چک
   می‌کند که اپ hydrate می‌شود یا نه:
     CSP قدیم:  script-src 'self'                     → انتظار: صفحهٔ خالی
     CSP جدید:  script-src 'self' 'unsafe-inline'     → انتظار: آنبوردینگ رندر می‌شود
   خروجی: گزارش گذروندن/مردودشدن + خطاهای کنسول (نقض CSP) */
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, cpSync, rmSync } from 'node:fs';
import { join, extname } from 'node:path';
import { chromium } from 'playwright';

const ROOT = join(process.cwd(), 'out');
const TMP = '/tmp/csp-proof';
const OLD_CSP =
  "default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; " +
  "style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' ipc: http://ipc.localhost";
const NEW_CSP =
  "default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; " +
  "font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; " +
  "connect-src 'self' ipc: http://ipc.localhost";

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json',
  '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
};

function serve(dir, port) {
  const srv = createServer((req, res) => {
    let p = decodeURIComponent((req.url || '/').split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    let file = join(dir, p);
    if (!existsSync(file) && existsSync(file + '.html')) file += '.html'; // trailingSlash
    if (!existsSync(file)) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  return new Promise((ok) => srv.listen(port, () => ok(srv)));
}

/* تزریق meta CSP دقیقاً همان‌طور که تاوری انجام می‌دهد */
function variant(name, csp) {
  const dir = join(TMP, name);
  rmSync(dir, { recursive: true, force: true });
  cpSync(ROOT, dir, { recursive: true });
  const f = join(dir, 'index.html');
  const html = readFileSync(f, 'utf8');
  const meta = `<meta http-equiv="Content-Security-Policy" content="${csp}">`;
  if (!html.includes('<head>')) throw new Error('no <head> in index.html');
  writeFileSync(f, html.replace('<head>', '<head>\n    ' + meta));
  return dir;
}

async function probe(port, label) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 402, height: 874 } });
  const violations = [];
  page.on('console', (m) => {
    const t = m.text();
    if (t.includes('Content Security Policy') || t.includes('violates')) violations.push(t.slice(0, 140));
  });
  page.on('pageerror', (e) => violations.push('pageerror: ' + String(e).slice(0, 140)));
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
  await page.waitForTimeout(3500); // فرصت hydrate
  const res = await page.evaluate(() => {
    const main = document.querySelector('main.screen');
    const txt = document.body.innerText || '';
    return {
      mainChildren: main ? main.children.length : -1,
      hasOnboarding: txt.includes('شروع کنیم') || txt.includes('دفترچه'),
      textLen: txt.trim().length,
    };
  });
  await page.screenshot({ path: `/tmp/csp-proof/${label}.png` });
  await browser.close();
  return { ...res, violations: violations.slice(0, 3) };
}

const show = async (dir, port, label) => {
  const srv = await serve(dir, port);
  try { return await probe(port, label); } finally { srv.close(); }
};

const run = async () => {
  rmSync(TMP, { recursive: true, force: true });
  const oldDir = variant('old', OLD_CSP);
  const newDir = variant('new', NEW_CSP);
  const oldRes = await show(oldDir, 4173, 'old');
  const newRes = await show(newDir, 4174, 'new');
  const verdict = (r) => (r.mainChildren > 0 && r.hasOnboarding ? 'PASS ✅ رندر شد' : 'FAIL ❌ صفحهٔ خالی');
  console.log('────────────────────────────────────────────');
  console.log('CSP قدیم (script-src \'self\'):');
  console.log(`  main.screen children=${oldRes.mainChildren}  onboarding=${oldRes.hasOnboarding}  textLen=${oldRes.textLen}  → ${verdict(oldRes)}`);
  oldRes.violations.forEach((v) => console.log('  console:', v));
  console.log('CSP جدید (script-src \'self\' \'unsafe-inline\'):');
  console.log(`  main.screen children=${newRes.mainChildren}  onboarding=${newRes.hasOnboarding}  textLen=${newRes.textLen}  → ${verdict(newRes)}`);
  newRes.violations.forEach((v) => console.log('  console:', v));
  const okAll = oldRes.mainChildren <= 0 && !oldRes.hasOnboarding && newRes.mainChildren > 0 && newRes.hasOnboarding;
  console.log('────────────────────────────────────────────');
  console.log(okAll
    ? '✓ اثبات کامل: CSP قدیم باعث صفحهٔ خالی بود و CSP جدید مشکل را حل می‌کند'
    : '✗ الگوی انتظار برقرار نشد — خروجی بالا را بررسی کن');
  process.exit(okAll ? 0 : 1);
};
run().catch((e) => { console.error(e); process.exit(1); });
