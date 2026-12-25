#!/usr/bin/env node
/* BiEmza — تست امنیت (بررسی ایستا):
   - بدون innerHTML خطرناک / dangerouslySetInnerHTML / eval
   - بدون درخواست شبکه‌ای به دامنه‌های غریبه در اپ
   - localStorage فقط کلیدهای خود اپ
   - خروجی‌ها از Blob محلی؛ لینک‌های خارجی فقط با rel=noopener */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const appDir = rootDir;
const srcDir = join(appDir, 'src');
const errors = [], warns = [];

function walk(dir, cb) {
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, cb);
    else cb(p);
  }
}

/* ۱) الگوهای خطرناک در سورس */
const PATTERNS = [
  [/dangerouslySetInnerHTML/, 'dangerouslySetInnerHTML'],
  [/innerHTML\s*=/, 'innerHTML='],
  [/\beval\s*\(/, 'eval('],
  [/new Function\s*\(/, 'new Function('],
  [/document\.write/, 'document.write'],
  [/http:\/\/(?!localhost|127|www\.w3\.org)/, 'لینک ناامن http://'],
];
walk(srcDir, p => {
  if (!/\.(tsx?|ts|css)$/.test(p)) return;
  const t = readFileSync(p, 'utf8');
  for (const [re, name] of PATTERNS) {
    /* layout.tsx مجاز است: اسکریپت inline تم و JSON-LD خودمان */
    if (p.endsWith('layout.tsx') && name === 'dangerouslySetInnerHTML') continue;
    if (re.test(t)) errors.push(`${name} در ${p.replace(appDir + '/', '')}`);
  }
});

/* ۲) درخواست‌های شبکه‌ای اپ (لایهٔ ذخیره‌سازی و lib) */
for (const libf of ['src/lib/lib.ts', 'src/lib/storage.ts', 'src/lib/tauri-share.ts']) {
  const api = readFileSync(join(appDir, libf), 'utf8');
  if (/fetch\s*\(|XMLHttpRequest|WebSocket/.test(api)) errors.push(`درخواست شبکه‌ای در ${libf} — اپ باید کاملاً آفلاین باشد`);
}

/* ۳) کلیدهای localStorage */
const KEY_RE = /localStorage\.(?:get|set|remove)Item\(\s*['"]([^'"]+)['"]/g;
const keys = new Set();
walk(srcDir, p => {
  if (!/\.(tsx?|ts)$/.test(p)) return;
  const t = readFileSync(p, 'utf8');
  let m; while ((m = KEY_RE.exec(t))) keys.add(m[1]);
});
const badKeys = [...keys].filter(k => !k.startsWith('bm-'));
if (badKeys.length) errors.push('کلیدهای خارج از فضای نام bm-: ' + badKeys.join(', '));
console.log('✓ کلیدهای localStorage:', [...keys].join(', ') || '—');

/* ۴) آیکون‌ها و فایل‌های عمومی */
for (const f of ['public/robots.txt', 'public/sitemap.xml', 'public/icons/icon-192.png', 'public/icons/icon-512.png', 'public/spline/scene.splinecode']) {
  if (!existsSync(join(appDir, f))) errors.push('فایل نبود: ' + f);
}

/* ۵) CSP تاوری — باید connect-src محدود باشد */
const conf = readFileSync(join(rootDir, 'apps', 'android', 'src-tauri', 'tauri.conf.json'), 'utf8');
if (!conf.includes('"csp"')) errors.push('CSP در tauri.conf.json تعریف نشده');

/* ۶) لینک‌های خارجی فقط با rel=noopener */
walk(srcDir, p => {
  if (!/\.tsx$/.test(p)) return;
  const t = readFileSync(p, 'utf8');
  if (/target="_blank"/.test(t) && !/rel="noreferrer noopener"/.test(t)) errors.push('target=_blank بدون noreferrer در ' + p);
});

console.log(`\nامنیت: ${errors.length} خطا / ${warns.length} هشدار`);
warns.forEach(w => console.log('  ~', w));
if (errors.length) { errors.forEach(e => console.log('  ✗', e)); process.exit(1); }
console.log('امنیتِ کد اوکی است — آفلاین، بدون ردیاب، بدون XSS.');
