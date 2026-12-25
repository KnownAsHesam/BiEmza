#!/usr/bin/env node
/* BiEmza — بیلدِ دو هدفِ جدا: «سایت» و «اپ» (Next.js static export)
   ─────────────────────────────────────────────────────────────────
   ریشهٔ باگِ «اپ داخل لندینگ و لندینگ داخل اپ» همین‌جا حل می‌شود:
   یک بیلدِ Next هر دو را در out/ می‌ریخت؛ حالا هر هدف فقط مسیرهای خودش را می‌سازد.

   دو هدف:
     TARGET=site  → فقط لندینگ (خانه/امکانات/دریافت/درباره/تماس/قوانین/۴۰۴)
                    خروجی: out/ برای گیت‌هاب‌پیج — «هیچ» کدی از اپ در آن نیست؛
                    مسیر /app اصلاً وجود ندارد (۴۰۴ می‌شود).
     TARGET=app   → فقط خودِ اپ (دفترچهٔ خاطرات) در ریشهٔ out/index.html
                    خروجی: out/ برای شِل‌های تَوری (apps/android/dist) —
                    «هیچ» صفحه‌ای از لندینگ در آن نیست.

   پیش‌فرض (بدون TARGET): اگر BASE ست شده باشد → site، وگرنه → app.
   بنابراین pages.yml (با BASE=/BiEmza/) سایت می‌سازد و mobile-build.yml اپ را.

   روش جداسازی: مسیرِ اضافه قبل از بیلد به .route-stash/ منتقل می‌شود و
   در finally برمی‌گردد؛ بعد از بیلد هم ادعاهای سخت (assert) چک می‌شوند تا
   «بار صدم» هیچ نشتی بین سایت و اپ ممکن نباشد.

   استفاده:
     TARGET=site BASE=/BiEmza/ node scripts/build.mjs   (گیت‌هاب‌پیج)
     TARGET=app             node scripts/build.mjs      (باندل اپ موبایل)
     npm run build:pages / npm run build:app */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));
const srcApp = join(rootDir, 'src', 'app');
const stash = join(rootDir, '.route-stash');
const dstShots = join(rootDir, 'public', 'img', 'shots');

/* ۱) همگام‌سازی تصاویر shots → public/img/shots (برای گالری و کارت‌اوربیت) */
mkdirSync(dstShots, { recursive: true });
let copied = 0;
for (const dir of ['app', 'site']) {
  const from = join(rootDir, 'shots', dir);
  if (!existsSync(from)) continue;
  for (const f of readdirSync(from)) {
    if (f.endsWith('.png')) { copyFileSync(join(from, f), join(dstShots, f)); copied++; }
  }
}
console.log(`✓ ${copied} تصویر داخل public/img/shots همگام شد`);

/* ۲) base و هدفِ بیلد */
let base = process.env.BASE || '/';
if (!base.startsWith('/')) base = '/' + base;
if (!base.endsWith('/')) base += '/';

let target = (process.env.TARGET || '').trim().toLowerCase();
if (!target) target = base !== '/' ? 'site' : 'app';
if (target !== 'site' && target !== 'app') {
  console.error('✗ TARGET نامعتبر است — فقط site یا app');
  process.exit(1);
}
console.log(`■ هدف بیلد: ${target.toUpperCase()}  (basePath=${base})`);

/* ۳) جابه‌جایی امنِ مسیرها — هر هدف فقط مسیرهای خودش را می‌بیند */

/* بازگردانیِ هر مانده‌ای از بیلدِ نیمه‌کارهٔ قبل (self-heal) */
function restoreStash() {
  const siteStash = join(stash, 'site');
  const appStash = join(stash, 'app');
  if (existsSync(siteStash)) {
    rmSync(join(srcApp, '(site)'), { recursive: true, force: true });
    renameSync(siteStash, join(srcApp, '(site)'));
    console.log('↩ stash قبلی: (site) برگردانده شد');
  }
  if (existsSync(appStash)) {
    rmSync(join(srcApp, 'app'), { recursive: true, force: true });
    renameSync(appStash, join(srcApp, 'app'));
    console.log('↩ stash قبلی: app برگردانده شد');
  }
  /* page.tsx ساخته‌شدهٔ بیلد اپ اگر مانده، پاک کن */
  const rootPage = join(srcApp, 'page.tsx');
  if (existsSync(rootPage)) {
    const t = readFileSync(rootPage, 'utf8');
    if (t.includes('GENERATED-BY-BUILD-MJS')) rmSync(rootPage, { force: true });
  }
}
restoreStash();

rmSync(stash, { recursive: true, force: true });
mkdirSync(stash, { recursive: true });

const moved = []; /* [fromDir, toDir] — برای بازگردانی در finally */
const generated = []; /* فایل‌های موقتی که خودمان می‌سازیم */

try {
  /* مسیر اپ (src/app/app) در «هر دو» هدف کنار می‌رود:
     - در site چون نباید هیچ اثری از اپ در سایت باشد
     - در app چون اپ باید در «ریشه» باز شود نه در /app */
  if (existsSync(join(srcApp, 'app'))) {
    renameSync(join(srcApp, 'app'), join(stash, 'app'));
    moved.push([join(stash, 'app'), join(srcApp, 'app')]);
    console.log('↔ مسیر /app از بیلد کنار رفت');
  }

  if (target === 'app') {
    /* صفحه‌های لندینگ نباید در باندل اپ باشند */
    if (existsSync(join(srcApp, '(site)'))) {
      renameSync(join(srcApp, '(site)'), join(stash, 'site'));
      moved.push([join(stash, 'site'), join(srcApp, '(site)')]);
      console.log('↔ صفحه‌های لندینگ از بیلد اپ کنار رفتند');
    }
    /* اپ در ریشه — index.html خودِ دفترچهٔ خاطرات می‌شود */
    writeFileSync(
      join(srcApp, 'page.tsx'),
      `import DiaryApp from '../appui/DiaryApp';

/* GENERATED-BY-BUILD-MJS — این فایل موقتِ بیلدِ اپ است (TARGET=app)؛ کامیت نشود.
   دفترچهٔ خاطرات در ریشهٔ out/index.html قرار می‌گیرد تا اپِ تَوری مستقیم خودش را باز کند. */
export default function Page() {
  return <DiaryApp />;
}
`,
      'utf8',
    );
    generated.push(join(srcApp, 'page.tsx'));
    console.log('↔ دفترچهٔ خاطرات در ریشهٔ / قرار گرفت');
  }

  /* ۴) next build — static export به out/ */
  const env = { ...process.env, NEXT_PUBLIC_BASE: base };
  rmSync(join(rootDir, 'out'), { recursive: true, force: true });
  const r = spawnSync('npx', ['next', 'build'], { cwd: rootDir, stdio: 'inherit', env });
  if (r.status !== 0) { console.error('✗ بیلد Next شکست خورد'); process.exitCode = r.status || 1; throw new Error('next build failed'); }

  /* ۵) ادعاهای سخت — نشتیِ بین سایت و اپ = شکست بیلد */
  const dist = join(rootDir, 'out');
  const readHtml = (p) => { try { return readFileSync(join(dist, p), 'utf8'); } catch { return ''; } };
  const APP_MARKERS = ['شروع کنیم', 'دفترچهٔ خصوصی امضات'];
  const SITE_MARKERS = ['زندگی‌ات، ورق به ورق', 'دریافت بی‌امضا'];

  if (!existsSync(join(dist, 'index.html'))) {
    console.error('✗ خروجی out/index.html پیدا نشد — static export ناموفق؟');
    process.exitCode = 1;
    throw new Error('no index.html');
  }

  if (target === 'site') {
    const index = readHtml('index.html');
    const bad = [];
    if (existsSync(join(dist, 'app'))) bad.push('پوشهٔ out/app نباید در بیلد سایت وجود داشته باشد');
    for (const m of SITE_MARKERS) if (!index.includes(m)) bad.push(`متنِ سایت «${m}» در index.html نیست`);
    for (const m of APP_MARKERS) if (index.includes(m)) bad.push(`متنِ اپ «${m}» در بیلد سایت نشت کرده!`);
    if (bad.length) {
      bad.forEach((b) => console.error('✗ ' + b));
      process.exitCode = 1;
      throw new Error('site build leaked app code');
    }
    console.log('✓ ادعاها تأیید شد: out/ فقط لندینگ است — هیچ کدی از اپ در آن نیست (مسیر /app وجود ندارد)');
  } else {
    const index = readHtml('index.html');
    const bad = [];
    /* اپ در SSR فقط پوستهٔ خالی <main class="screen"> رندر می‌کند (تنظیمات سمت کلاینت لود می‌شود)
       — پس نشانهٔ درستِ HTML، همین پوسته است و نشانهٔ محتوا، متن داخل باندل JS اپ */
    if (!index.includes('class="screen"')) bad.push('پوستهٔ اپ (<main class="screen">) در index.html نیست — اپ در ریشه باز نمی‌شود');
    let bundleHasApp = false;
    const walkJs = (d) => {
      for (const f of readdirSync(d)) {
        const p = join(d, f);
        if (p.endsWith('.js')) { const t = readFileSync(p, 'utf8'); if (t.includes('شروع کنیم') && t.includes('دفترچهٔ خصوصی امضات')) { bundleHasApp = true; return; } }
        else if (!p.endsWith('.map')) { try { walkJs(p); } catch { if (bundleHasApp) return; } }
      }
    };
    const chunksDir = join(dist, '_next');
    if (existsSync(chunksDir)) walkJs(chunksDir);
    if (!bundleHasApp) bad.push('متنِ آنبوردینگ اپ در باندل JS نیست — کد اپ داخل خروجی لود نمی‌شود');
    for (const m of SITE_MARKERS) if (index.includes(m)) bad.push(`متنِ لندینگ «${m}» در باندل اپ نشت کرده!`);
    for (const route of ['about', 'contact', 'download', 'features', 'shots', 'privacy-policy', 'terms', 'app']) {
      if (existsSync(join(dist, route))) bad.push(`پوشهٔ out/${route} (لندینگ) نباید در باندل اپ باشد`);
    }
    if (bad.length) {
      bad.forEach((b) => console.error('✗ ' + b));
      process.exitCode = 1;
      throw new Error('app build leaked landing code');
    }
    console.log('✓ ادعاها تأیید شد: out/ فقط خودِ اپ است — هیچ صفحه‌ای از لندینگ در آن نیست');
  }

  /* ۶) 404.html — Next خودش از not-found می‌سازد؛ فقط برای fallback پوشه‌های بدون index */
  if (!existsSync(join(dist, '404.html'))) {
    copyFileSync(join(dist, 'index.html'), join(dist, '404.html'));
    console.log('✓ out/404.html برای fallback ساخته شد (از index)');
  } else {
    console.log('✓ out/404.html اختصاصی Next حفظ شد');
  }
  console.log(`✓ بیلد کامل شد (out) — هدف=${target} basePath=${base}`);
} finally {
  /* ۷) بازگردانی کامل سورس — ریپو باید همیشه تمیز بماند */
  for (const [from, to] of moved) {
    rmSync(to, { recursive: true, force: true });
    renameSync(from, to);
  }
  for (const g of generated) rmSync(g, { force: true });
  rmSync(stash, { recursive: true, force: true });
  if (moved.length || generated.length) console.log('↩ سورس پروژه بازگردانی شد — بدون هیچ تغییر ماندگار');
}
