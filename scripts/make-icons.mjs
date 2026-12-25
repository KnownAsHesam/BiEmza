#!/usr/bin/env node
/* BiEmza — بازتولید همهٔ آیکون‌های لوگو با پس‌زمینهٔ شفاف
   منبعِ شکل: app/public/icons/favicon.svg (ستارهٔ گرادیانِ صورتیِ برند)
   - favicon-32/48: ستارهٔ کامل (مثل خودِ SVG)
   - apple-touch-icon 180، icon-192/512: ستاره در نسبت‌های قدیمی، بدون کاشی
   - آیکون‌های تاوری (app/src-tauri/icons) از icon-512 با biemza-make-tauri-icons.py ساخته می‌شوند
   استفاده: node scripts/make-icons.mjs */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const svgPath = join(root, 'public', 'icons', 'favicon.svg');
const svgMarkup = readFileSync(svgPath, 'utf8');

/* [مسیر خروجی، اندازهٔ نهایی، درصدِ قطرِ ستاره] */
const TARGETS = [
  [join(root, 'public', 'icons', 'favicon-32.png'), 32, 100],
  [join(root, 'public', 'icons', 'favicon-48.png'), 48, 100],
  [join(root, 'public', 'icons', 'apple-touch-icon.png'), 180, 82],
  [join(root, 'public', 'icons', 'icon-192.png'), 192, 86],
  [join(root, 'public', 'icons', 'icon-512.png'), 512, 86],
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });

for (const [out, size, pct] of TARGETS) {
  await page.setViewportSize({ width: size, height: size });
  const star = Math.round(size * pct / 100);
  const pad = Math.round((size - star) / 2);
  await page.setContent(
    `<body style="margin:0;background:transparent;overflow:hidden">
       <div style="position:absolute;left:${pad}px;top:${pad}px;width:${star}px;height:${star}px">
         <style>svg{width:100%;height:100%;display:block}</style>
         ${svgMarkup}
       </div>
     </body>`
  );
  await page.screenshot({ path: out, omitBackground: true });
  console.log('✓ ' + out.replace(root + '/', '') + ' — ' + size + '×' + size + ' ستاره ' + pct + '٪');
}

await browser.close();
console.log('تمام — همهٔ آیکون‌ها شفاف شدند');
