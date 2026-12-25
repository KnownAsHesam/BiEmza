#!/usr/bin/env node
/* BiEmza — ساخت آیکونِ اصلیِ اپ (app-icon.png در ریشهٔ ریپو)
   منبعِ شکل: همان ستارهٔ ۸ گلبرگ صورتیِ برند (public/icons/favicon.svg)
   بک‌گراند: مشکیِ برند (#0B0B0D) — مثل تمِ خود اپ؛ ستاره در مرکز.
   این فایل مبنای همهٔ آیکون‌های پلتفرم‌هاست:
     npx tauri icon app-icon.png  (داخل apps/android و apps/ios)
   آیکونِ لانچرِ اندروید و آیکونِ iOS از همین فایل ساخته می‌شود —
   دیگر خبری از آیکونِ پیش‌فرضِ تَوری نیست.
   استفاده: node scripts/make-app-icon.mjs */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/* ستارهٔ ۸ گلبرگ برند — دقیقاً همان path های favicon.svg */
const petal = 'M 0,-1 C 4.5,-7 5.5,-15 0,-22 C -5.5,-15 -4.5,-7 0,-1 Z';
const star = `
    <path d="${petal}"/>
    <path transform="rotate(90)" d="${petal}"/>
    <path transform="rotate(180)" d="${petal}"/>
    <path transform="rotate(270)" d="${petal}"/>
    <path transform="rotate(45) scale(0.72)" d="${petal}"/>
    <path transform="rotate(135) scale(0.72)" d="${petal}"/>
    <path transform="rotate(225) scale(0.72)" d="${petal}"/>
    <path transform="rotate(315) scale(0.72)" d="${petal}"/>
    <circle r="2.6"/>`;

/* کاشیِ کامل — بک‌گراندِ تختِ تیره + ستارهٔ برند در مرکز (۶۴٪ قطر) */
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="-24 -24 48 48">
  <rect x="-24" y="-24" width="48" height="48" fill="#0B0B0D"/>
  <g fill="#FF2F8E" transform="scale(0.68)">${star}</g>
</svg>`;

writeFileSync(join(root, 'app-icon.svg'), svg, 'utf8');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
await page.setContent(
  `<body style="margin:0;overflow:hidden">
     <style>svg{width:100vw;height:100vh;display:block}</style>
     ${svg}
   </body>`,
);
await page.screenshot({ path: join(root, 'app-icon.png') });
await browser.close();
console.log('✓ app-icon.png (1024×1024) ساخته شد — ستارهٔ برند روی کاشیِ تیره');
console.log('  حالا داخل هر شِل بگیر:  cd apps/android && npx tauri icon ../../app-icon.png');
