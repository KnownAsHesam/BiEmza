#!/usr/bin/env node
/* BiEmza — ساخت og-image.png (1200×630) از هیروی جدید */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const appDir = root;
const PORT = 4173;
const BASE = `http://127.0.0.1:${PORT}`;

const server = spawn('node', [join(root, 'scripts', 'serve.mjs')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
await new Promise(ok => {
  const t = setTimeout(ok, 6000);
  server.stdout.on('data', d => { if (String(d).includes('پیش‌نمایش')) { clearTimeout(t); ok(); } });
});

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, colorScheme: 'dark' });
await page.addInitScript(() => localStorage.setItem('bm-theme', 'dark'));
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2200);
await page.screenshot({ path: join(appDir, 'public', 'img', 'og-image.png') });
console.log('✓ app/public/img/og-image.png');
await browser.close();
server.kill();
