#!/usr/bin/env node
/* BiEmza — عکاسی آروم از صفحات سایت (موبایل + دسکتاپ، تمام‌صفحه)
   قبل از عکاسی، صفحه را اسکرول می‌کنیم تا همهٔ ریویل‌ها و تصاویرِ lazy لود شوند. */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const appDir = root;
const out1 = join(root, 'shots', 'site');
const out2 = join(appDir, 'public', 'img', 'shots');
mkdirSync(out1, { recursive: true });
mkdirSync(out2, { recursive: true });

const PORT = 4172;
const BASE = `http://127.0.0.1:${PORT}`;

const server = spawn('node', [join(rootDir, 'scripts', 'serve.mjs')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
await new Promise((ok, no) => {
  const t = setTimeout(ok, 6000);
  server.stdout.on('data', d => { if (String(d).includes('پیش‌نمایش')) { clearTimeout(t); ok(); } });
  server.stderr.on('data', d => { if (String(d).includes('EADDRINUSE')) { clearTimeout(t); no(new Error('پورت اشغال است')); } });
}).catch(e => { console.error(e.message); server.kill(); process.exit(1); });

const browser = await chromium.launch();

const PAGES = [
  ['/', 'site-home.png'],
  ['/features/', 'site-features.png'],
  ['/shots/', 'site-shots.png'],
  ['/download/', 'site-download.png'],
  ['/about/', 'site-about.png'],
  ['/contact/', 'site-contact.png'],
  ['/privacy-policy/', 'site-privacy.png'],
  ['/terms/', 'site-terms.png'],
  ['/no-such-page', 'site-404.png'],
];

async function calmFull(page, settle = 900) {
  await page.evaluate(() => document.fonts.ready);
  /* اسکرولِ کامل برای روشن‌شدن ریویل‌ها و لود تصاویر lazy */
  await page.evaluate(async () => {
    const h = document.body.scrollHeight;
    for (let y = 0; y <= h; y += 320) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
    scrollTo(0, 0);
    await new Promise(r => setTimeout(r, 250));
  });
  await page.waitForTimeout(settle);
}

async function shootOnce(ctx, url, name, fullPage) {
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('  [pageerror]', e.message.slice(0, 120)));
  await page.goto(BASE + url, { waitUntil: 'networkidle' });
  await calmFull(page);
  /* animations:'disabled' — وگرنه بلور و انیمیشن‌های بی‌نهایت، عکاسی را تایم‌اوت می‌کنند */
  await page.screenshot({ path: join(out1, name), fullPage, animations: 'disabled', timeout: 60000 });
  copyFileSync(join(out1, name), join(out2, name));
  console.log('✓ shots/site/' + name);
  await page.close();
}

async function shoot(ctx, url, name, fullPage = true) {
  /* یک بار تلاشِ مجدد — خطای گذرای Page.captureScreenshot در هدلس */
  try {
    await shootOnce(ctx, url, name, fullPage);
  } catch (e) {
    console.log('  ↻ تلاش مجدد برای', name, '—', e.message.split('\n')[0].slice(0, 80));
    await new Promise(r => setTimeout(r, 2500));
    await shootOnce(ctx, url, name, fullPage);
  }
}

try {
  /* موبایل ۳۹۰×۸۴۴ @2x — تمام‌صفحه — با تم تاریک (هویت برند) */
  const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'dark' });
  await mob.addInitScript(() => localStorage.setItem('bm-theme', 'dark'));
  for (const [u, n] of PAGES) await shoot(mob, u, n);
  await mob.close();

  /* دسکتاپ ۱۴۴۰×۹۰۰ — خانه */
  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: 'dark' });
  await desk.addInitScript(() => localStorage.setItem('bm-theme', 'dark'));
  await shoot(desk, '/', 'site-home-desktop.png');
  await desk.close();
} catch (e) {
  console.error('✗ خطا در عکاسی:', e.message);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.kill();
}
console.log('تمام — عکاسی سایت');
