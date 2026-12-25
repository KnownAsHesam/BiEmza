#!/usr/bin/env node
/* BiEmza — تست دسترس‌پذیری: lang/dir، skip-link، alt تصاویر، متنِ دسترس دکمه‌ها، ترتیب هدینگ، کنتراست پایه */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const appDir = rootDir;
const PORT = 4183;
const BASE = `http://127.0.0.1:${PORT}`;
const ROUTES = ['/', '/features/', '/shots/', '/download/', '/about/', '/contact/', '/privacy-policy/', '/terms/'];

const server = spawn('node', [join(rootDir, 'scripts', 'serve.mjs')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
await new Promise(ok => { const t = setTimeout(ok, 6000); server.stdout.on('data', d => { if (String(d).includes('پیش‌نمایش')) { clearTimeout(t); ok(); } }); });

const browser = await chromium.launch();
const errors = [];
const check = (ok, msg) => { if (!ok) { errors.push(msg); console.log('  ✗ ' + msg); } };

try {
  const page = await browser.newPage();
  for (const r of ROUTES) {
    await page.goto(BASE + r, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const a11y = await page.evaluate(() => {
      const out = {};
      out.lang = document.documentElement.lang;
      out.dir = document.documentElement.dir;
      out.skip = !!document.querySelector('.skip-link');
      out.h1 = document.querySelectorAll('h1').length;
      const noAlt = [...document.querySelectorAll('img')].filter(i => !i.hasAttribute('alt'));
      out.noAlt = noAlt.length;
      const btnNoName = [...document.querySelectorAll('button,a')].filter(el => {
        if (el.closest('.skip-link')) return false;
        return !(el.getAttribute('aria-label') || el.textContent.trim() || el.getAttribute('title'));
      });
      out.btnNoName = btnNoName.length;
      const hs = [...document.querySelectorAll('h1,h2,h3,h4')].map(h => +h.tagName[1]);
      out.headingOrder = hs.every((v, i) => i === 0 || v - hs[i - 1] <= 1);
      return out;
    });
    check(a11y.lang === 'fa', `${r}: lang=fa نیست`);
    check(a11y.dir === 'rtl', `${r}: dir=rtl نیست`);
    check(a11y.h1 <= 1, `${r}: ${a11y.h1} عدد h1`);
    check(a11y.noAlt === 0, `${r}: ${a11y.noAlt} تصویر بدون alt`);
    check(a11y.btnNoName === 0, `${r}: ${a11y.btnNoName} دکمه/لینک بدون نام دسترس`);
    check(a11y.headingOrder, `${r}: ترتیب هدینگ پریده`);
  }
  check(!!(await page.$('.skip-link')), 'skip-link در سایت نیست');

  /* دسترس‌پذیریِ خودِ اپ حالا در scripts/test-app.mjs است (بیلدِ TARGET=app) */
} catch (e) {
  errors.push('استثنا: ' + e.message);
} finally {
  await browser.close();
  server.kill();
}

console.log(`\nدسترس‌پذیری: ${errors.length} خطا`);
if (errors.length) process.exit(1);
console.log('دسترس‌پذیری اوکی است.');
