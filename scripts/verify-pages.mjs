#!/usr/bin/env node
/* وریفای صفحه‌های درباره و تماس — باید محتوا نمایان باشد و آیکون‌ها سایز درست داشته باشند */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const appDir = root;
const BASE_PATH = process.env.VERIFY_BASE || '';
const PORT = process.env.VERIFY_PORT || 4173;
const BASE = `http://127.0.0.1:${PORT}`;

const server = spawn('node', [join(root, "scripts", "serve.mjs")], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
await new Promise(ok => { const t = setTimeout(ok, 6000); server.stdout.on('data', d => { if (String(d).includes('پیش‌نمایش')) { clearTimeout(t); ok(); } }); });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
await ctx.addInitScript(() => localStorage.setItem('bm-theme', 'dark'));
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

for (const route of ['contact', 'about']) {
  await page.goto(BASE + BASE_PATH + '/' + route + '/', { waitUntil: 'load', timeout: 45000 });
  await page.evaluate(() => document.fonts.ready);
  /* اسکرول آرام تا همهٔ .rv ها نمایان شوند */
  await page.evaluate(async () => {
    const h = document.body.scrollHeight;
    for (let y = 0; y <= h; y += 300) { scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); }
    scrollTo(0, 0);
    await new Promise(r => setTimeout(r, 300));
  });
  await page.waitForTimeout(900);
  const stat = await page.evaluate(() => {
    const rvTotal = document.querySelectorAll('.rv').length;
    const rvHidden = document.querySelectorAll('.rv:not(.in)').length;
    const visibleText = (document.querySelector('.over-ghost') || {}).textContent || '';
    const bigIcons = Array.from(document.querySelectorAll('.ghband svg, .gh-visual svg, .gh-ico svg'))
      .filter(s => { const r = s.getBoundingClientRect(); return r.width > 260; }).length;
    const ghband = document.querySelector('.ghband');
    const ghbandH = ghband ? Math.round(ghband.getBoundingClientRect().height) : 0;
    return { rvTotal, rvHidden, visibleText, bigIcons, ghbandH };
  });
  console.log(route.toUpperCase(), JSON.stringify(stat));
  await page.screenshot({ path: join(root, 'shots', `_verify-${route}.png`), fullPage: true, animations: 'disabled', timeout: 60000 });
}
console.log('JS-ERRORS:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
server.kill();
process.exit(0);
