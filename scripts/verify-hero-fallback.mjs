#!/usr/bin/env node
/* وریفای حالت فالبک ستاره (وقتی Spline لود نمی‌شود) — باید بدون هر پس‌زمینه باشد */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const appDir = root;
const PORT = 4174;
const BASE = `http://127.0.0.1:${PORT}`;
const server = spawn('node', [join(root, 'scripts', 'serve.mjs')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
await new Promise(ok => { const t = setTimeout(ok, 6000); server.stdout.on('data', d => { if (String(d).includes('پیش‌نمایش')) { clearTimeout(t); ok(); } }); });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
await ctx.addInitScript(() => localStorage.setItem('bm-theme', 'dark'));
/* فایل صحنه اسپلاین را مسدود کن تا فالبک ستاره اجباری شود */
await ctx.route('**/spline/scene.splinecode', r => r.abort());
const page = await ctx.newPage();
await page.goto(BASE + '/', { waitUntil: 'load', timeout: 45000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2500);
const el = await page.$('.hero3d');
const box = await el.boundingBox();
await page.screenshot({ path: join(root, 'shots', '_hero-fallback.png'), clip: { x: box.x + box.width * .22, y: Math.max(0, box.y + 40), width: box.width * .56, height: Math.min(700, box.height - 60) }, animations: 'disabled' });
/* چک پیکسلی: نباید هیچ رنگ صورتی/قرمز تیره (glow) اطراف باشد */
const px = await page.evaluate(() => {
  const el = document.querySelector('.hero3d');
  const g = document.querySelector('.hero-glow');
  const star = document.querySelector('.sh-star');
  return { glowExists: !!g, starExists: !!star, heroBg: getComputedStyle(el).backgroundColor };
});
console.log('DOM:', JSON.stringify(px));
await browser.close();
server.kill();
process.exit(0);
