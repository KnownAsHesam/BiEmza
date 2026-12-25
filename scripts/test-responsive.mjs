#!/usr/bin/env node
/* BiEmza — تست ریسپانسیو: در همهٔ صفحه‌ها (موبایل/آیپد/تبلت/دسکتاپ) اسکرول افقی نباشد */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const appDir = rootDir;
const PORT = 4182;
const BASE = `http://127.0.0.1:${PORT}`;
const ROUTES = ['/', '/features/', '/shots/', '/download/', '/about/', '/contact/', '/privacy-policy/', '/terms/', '/no-x'];
const SIZES = [
  ['موبایل', 390, 844, 2],
  ['موبایل بزرگ', 430, 932, 2],
  ['آیپد عمودی', 768, 1024, 2],
  ['آیپد افقی', 1024, 768, 1],
  ['دسکتاپ', 1440, 900, 1],
];

const server = spawn('node', [join(rootDir, 'scripts', 'serve.mjs')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
await new Promise(ok => { const t = setTimeout(ok, 6000); server.stdout.on('data', d => { if (String(d).includes('پیش‌نمایش')) { clearTimeout(t); ok(); } }); });

const browser = await chromium.launch();
let fail = 0, pass = 0;
try {
  for (const [name, w, h, ds] of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: ds });
    const page = await ctx.newPage();
    for (const r of ROUTES) {
      await page.goto(BASE + r, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(420);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 1) { fail++; console.log(`  ✗ ${name} ${r}: ${overflow}px اسکرول افقی`); }
      else pass++;
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}
console.log(`\nریسپانسیو: ${pass} تیک / ${fail} خطا`);
if (fail) process.exit(1);
console.log('در همهٔ اندازه‌ها بدون اسکرول افقی.');
