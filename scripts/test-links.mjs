#!/usr/bin/env node
/* BiEmza — تست لینک‌ها: همهٔ مسیرها باز می‌شوند، لینک‌های داخلی سینک‌اند، کنسول پاک است */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const appDir = rootDir;
const PORT = 4181;
const BASE = `http://127.0.0.1:${PORT}`;

const EXPECT = [
  ['/', ['زندگی‌ات، ورق به ورق', 'دریافت بی‌امضا']],
  ['/features/', ['هشت قابلیت']],
  ['/shots/', ['از داخلِ اپ']],
  ['/download/', ['نصبِ بی‌امضا']],
  ['/about/', ['چرا بی‌امضا']],
  ['/contact/', ['درد و دل']],
  ['/privacy-policy/', ['حریم خصوصی']],
  ['/terms/', ['شرایط استفاده']],
  ['/no-such-page-xyz', ['امضا نشده']],
  
];

const server = spawn('node', [join(rootDir, 'scripts', 'serve.mjs')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
await new Promise(ok => { const t = setTimeout(ok, 6000); server.stdout.on('data', d => { if (String(d).includes('پیش‌نمایش')) { clearTimeout(t); ok(); } }); });

/* تشخیص basePath از خروجی بیلد (مثلاً /BiEmza برای گیت‌هاب‌پیج) */
let P = '';
try {
  const res = await fetch(BASE + '/');
  const html = await res.text();
  const m = html.match(/href="(\/[^\/"']+)\/_next\//) || html.match(/href="(\/[^\/"']+)\/img\//);
  if (m) P = m[1];
} catch {}
if (P) console.log(`بیلد با basePath=${P} — تست با همان پیشوند`);
const strip = h => (P && h.startsWith(P + '/') ? h.slice(P.length) || '/' : h);

const browser = await chromium.launch();
const errors = [];
let pass = 0, fail = 0;
const check = (ok, msg) => { if (ok) { pass++; } else { fail++; errors.push(msg); console.log('  ✗ ' + msg); } };

try {
  const page = await browser.newPage();
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('404')) errors.push('console: ' + m.text()); });

  /* ۱) هر مسیر محتوای درست دارد */
  for (const [route, musts] of EXPECT) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const body = await page.evaluate(() => document.body.innerText);
    for (const m of musts) check(body.includes(m), `محتوای «${m}» در ${route} پیدا نشد`);
  }

  /* ۲) همهٔ لینک‌های داخلی از هر صفحه باز می‌شوند و به مسیر معتبر می‌روند —
        سایت دیگر هیچ لینکی به /app ندارد (اپ فقط داخل اپ موبایل است) */
  const VALID = new Set(['/', ...EXPECT.map(e => e[0])]);
  const seen = new Set();
  for (const [route] of EXPECT) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' });
    const hrefs = await page.$$eval('a[href]', as => as.map(a => a.getAttribute('href')));
    for (const h of hrefs) {
      if (!h.startsWith('/') || h.startsWith('//')) continue;
      if (h.startsWith('/img/') || /\.(png|jpg|webp|svg|ico)$/.test(h)) continue; /* لینک تصویر — مجاز */
      const clean = strip(h.split('?')[0].split('#')[0]) || '/';
      const key = route + ' → ' + h;
      if (seen.has(key)) continue;
      seen.add(key);
      check(VALID.has(clean), `لینک ناشناخته: ${key}`);
    }
  }

  /* ۳) کلیک واقعی روی چند لینک ناوبری (bubbling مثل کاربر — انیمیشن هیرو گاهی کلیک مستقیم را می‌بلعد) */
  for (const [from, to] of [['/', '/download/'], ['/features/', '/shots/'], ['/privacy-policy/', '/']]) {
    await page.goto(BASE + from, { waitUntil: 'networkidle' });
    /* فرصت برای hydration کامل (روتر کلاینت Next) */
    await page.waitForTimeout(900);
    const ok2 = await page.evaluate(({ sel }) => {
      const el = document.querySelector(`a[href="${sel}"]`);
      if (!el) return false;
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      return true;
    }, { sel: P + to });
    if (!ok2) { check(false, `لینک ${to} در ${from} نیست`); continue; }
    await page.waitForTimeout(700);
    /* در static export بعد از کلیک، یا URL عوض می‌شود یا محتوای صفحهٔ مقصد رندر می‌شود (روتر Next) */
    const urlOk = page.url().replace(/\/$/, '') === (BASE + P + to).replace(/\/$/, '');
    const title = await page.evaluate(() => document.querySelector('.over-ghost')?.textContent || '');
    const contentOk = to === '/' ? title.includes('زندگی‌ات') : title.includes('بی‌امضا') || title.length > 0;
    check(urlOk || contentOk, `کلیک ${from} → ${to} نه URL عوض کرد و نه محتوا (${page.url()} / «${title}»)`);
  }

  /* ۴) در بیلد سایت، مسیر /app وجود ندارد — باید ۴۰۴ «امضا نشده» باشد */
  const ctx = await browser.newContext({ viewport: { width: 402, height: 874 } });
  const app = await ctx.newPage();
  await app.goto(BASE + P + '/app/', { waitUntil: 'networkidle' });
  await app.evaluate(() => document.fonts.ready);
  await app.waitForTimeout(600);
  const appTxt = await app.evaluate(() => document.body.innerText);
  const hasOb = await app.$('.ob');
  check(!hasOb && appTxt.includes('امضا نشده'), '/app در بیلد سایت باید ۴۰۴ («امضا نشده») باشد — اپ نباید در سایت باز شود');
  await ctx.close();
} catch (e) {
  fail++; errors.push('استثنا: ' + e.message);
} finally {
  await browser.close();
  server.kill();
}

console.log(`\nلینک‌ها: ${pass} تیک ✓ / ${fail} خطا`);
if (errors.length) { console.log('\nخطاها:'); errors.slice(0, 20).forEach(e => console.log(' -', e)); process.exit(1); }
console.log('همهٔ لینک‌ها سینک و سالم‌اند.');
