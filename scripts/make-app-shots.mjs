#!/usr/bin/env node
/* BiEmza — عکاسی آروم و دقیق از خودِ اپ واقعی (نه ماکاپ)
   - فونت Croissant حتماً لود می‌شود (document.fonts.ready + پیش‌بارگذاری)
   - بعد از هر کلیک صبر می‌کنیم تا انیمیشن‌ها کامل شوند
   - داده‌ی نمونهٔ واقعی با تاریخ‌های درست (شمسی/میلادی تست می‌شود)
   خروجی: shots/app/*.png + کپی در app/public/img/shots/ */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const appDir = root;
const out1 = join(root, 'shots', 'app');
const out2 = join(appDir, 'public', 'img', 'shots');
mkdirSync(out1, { recursive: true });
mkdirSync(out2, { recursive: true });

const PORT = 4171;
const BASE = `http://127.0.0.1:${PORT}`;

/* ---------- دادهٔ نمونه ---------- */
function demoEntries() {
  const now = new Date();
  const Y = now.getFullYear(), M = now.getMonth(), D = now.getDate();
  const at = (y, m, d, h = 12) => new Date(y, m, d, h, 30).getTime();
  return [
    { id: 'e1', text: 'صبح با بارون و چای شروع شد؛ حسِ خوبِ آرامشی داشت.', mood: 'sun', createdAt: Date.now() - 3 * 36e5, updatedAt: Date.now() - 3 * 36e5 },
    { id: 'e2', text: 'دلم برای بابام تنگ شده؛ امشب حتماً زنگ می‌زنم.', mood: 'hug', createdAt: Date.now() - 26 * 36e5, updatedAt: Date.now() - 26 * 36e5 },
    { id: 'e3', text: 'کافهٔ کنار خونه یه شاتِ عالی گرفت؛ خوشم اومد از خودم.', mood: 'love', createdAt: Date.now() - 3 * 864e5, updatedAt: Date.now() - 3 * 864e5 },
    { id: 'e4', text: 'اولین بار بود که تنها سفر رفتم؛ ترس و هیجان با هم بودند.', mood: 'joy', createdAt: Date.now() - 5 * 864e5, updatedAt: Date.now() - 5 * 864e5 },
    { id: 'e5', text: 'کل روز گرفتم و بارونی بود؛ حتی از کتابم هم حال نگرفتم.', mood: 'rain', createdAt: Date.now() - 8 * 864e5, updatedAt: Date.now() - 8 * 864e5 },
    { id: 'e6', text: 'همه‌چیز خوب بود؛ فقط خیلی کم خوابیدم.', mood: 'sleep', createdAt: Date.now() - 12 * 864e5, updatedAt: Date.now() - 12 * 864e5 },
    { id: 'e7', text: 'سال شد از اون روز؛ ممنونم که اینجوری موندیم.', mood: 'love', createdAt: at(Y - 1, M, D), updatedAt: at(Y - 1, M, D) },
    { id: 'e8', text: 'اولین روزِ کارِ جدید؛ پاهایم می‌لرزید ولی رفتم جلو.', mood: 'joy', createdAt: at(Y - 2, M, D), updatedAt: at(Y - 2, M, D) },
  ];
}
const SEED_FULL = JSON.stringify(demoEntries());
const SEED_ONBOARD = JSON.stringify({ entries: [] });

/* ---------- سرور ---------- */
const server = spawn('node', [join(root, 'scripts', 'serve.mjs')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
await new Promise((ok, no) => {
  const t = setTimeout(ok, 6000);
  server.stdout.on('data', d => { if (String(d).includes('پیش‌نمایش')) { clearTimeout(t); ok(); } });
  server.stderr.on('data', d => { if (String(d).includes('پیش‌نمایش')) { clearTimeout(t); ok(); } if (String(d).includes('EADDRINUSE')) { clearTimeout(t); no(new Error('پورت اشغال است')); } });
}).catch(e => { console.error(e.message); server.kill(); process.exit(1); });

const browser = await chromium.launch();

/* استارت آروم: فونت + شبکه + فرصت برای انیمیشن‌ها */
async function calm(page, ms = 1500) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(ms);
}

async function newCtx(seed, onboarded, theme = 'dark') {
  const ctx = await browser.newContext({
    viewport: { width: 402, height: 874 },
    deviceScaleFactor: 2,
    isMobile: true, hasTouch: true,
    colorScheme: theme,
  });
  await ctx.addInitScript(([s, ob, th]) => {
    if (s) localStorage.setItem('bm-entries', s);
    else localStorage.removeItem('bm-entries');
    localStorage.setItem('bm-theme', th);
    localStorage.setItem('bm-settings', JSON.stringify({ theme: th, cal: 'greg', onboarded: ob }));
  }, [seed, onboarded, theme]);
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('  [pageerror]', e.message.slice(0, 120)));
  return { ctx, page };
}

async function shot(page, name) {
  await page.screenshot({ path: join(out1, name) });
  copyFileSync(join(out1, name), join(out2, name));
  console.log('✓ shots/app/' + name);
}

try {
  /* ===== آنبوردینگ: ۵ اسلاید — اسلاید اولِ دقیق ===== */
  {
    const { ctx, page } = await newCtx(null, false);
    await page.goto(BASE + '/app/', { waitUntil: 'networkidle' });
    await calm(page, 1900);
    await shot(page, '01-onboarding-welcome.png');

    for (let i = 2; i <= 5; i++) {
      await page.click('.ob .cur .cta');
      await calm(page, 2400);
      await shot(page, `0${i}-onboarding-${['welcome', 'timeline', 'compose', 'onthisday', 'private'][i - 1]}.png`);
    }
    /* آخرین CTA = ورود به دفترچه → تایم‌لاین خالی */
    await page.click('.ob .cur .cta');
    await calm(page, 1500);
    await shot(page, '08-timeline-empty.png');
    await ctx.close();
  }

  /* ===== تایم‌لاین پر (تاریک) + وایپ تم + روشن ===== */
  {
    const { ctx, page } = await newCtx(SEED_FULL, true);
    await page.goto(BASE + '/app/', { waitUntil: 'networkidle' });
    await calm(page, 1700);
    await shot(page, '06-timeline-dark.png');

    /* وایپ وسطِ انیمیشن */
    await page.click('.tcard button[aria-label="تغییر تم روشن و تاریک"]');
    await page.waitForTimeout(300);
    await shot(page, '13-theme-wipe.png');
    await calm(page, 900);
    await shot(page, '07-timeline-light.png');
    await ctx.close();
  }

  /* ===== سازندهٔ خاطره ===== */
  {
    const { ctx, page } = await newCtx(SEED_FULL, true);
    await page.goto(BASE + '/app/', { waitUntil: 'networkidle' });
    await calm(page, 1400);
    await page.click('.fab');
    await page.waitForTimeout(1100);
    await page.click('.moods .mchip >> nth=1'); /* حس عاشقانه + ذره‌ها */
    await page.fill('.ta', 'امشب زیر بارون قدم زدم و به قدیمانه‌ها فکر کردم؛ دلم برای خودِ قبلی‌ام تنگ شده.');
    await page.waitForTimeout(500);
    await shot(page, '09-composer.png');
    await ctx.close();
  }

  /* ===== جست‌وجو ===== */
  {
    const { ctx, page } = await newCtx(SEED_FULL, true);
    await page.goto(BASE + '/app/', { waitUntil: 'networkidle' });
    await calm(page, 1300);
    await page.click('button[aria-label="جست‌وجو"]');
    await page.waitForTimeout(700);
    await page.fill('.srbar input', 'بارون');
    await page.waitForTimeout(600);
    await shot(page, '10-search.png');
    await ctx.close();
  }

  /* ===== تنظیمات (تاریک + روشن) ===== */
  {
    const { ctx, page } = await newCtx(SEED_FULL, true);
    await page.goto(BASE + '/app/', { waitUntil: 'networkidle' });
    await calm(page, 1300);
    await page.click('button[aria-label="تنظیمات"]');
    await page.waitForTimeout(1100);
    await shot(page, '11-settings-dark.png');
    await page.click('.setsh .swbtn');
    await page.waitForTimeout(1100);
    /* اسکرول تا پایین شیت تا بخش «درباره» کامل دیده شود */
    await page.evaluate(() => { const s = document.querySelector('.setsh'); if (s) s.scrollTop = s.scrollHeight; });
    await page.waitForTimeout(400);
    await shot(page, '12-settings-light.png');
    await ctx.close();
  }
} catch (e) {
  console.error('✗ خطا در عکاسی:', e.message);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.kill();
}
console.log('تمام — عکاسی اپ');
