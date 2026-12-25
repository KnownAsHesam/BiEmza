#!/usr/bin/env node
/* BiEmza — بررسی چشمی (chromium) بعد از فیکسِ مقیاس آنبوردینگ:
   ۱) ۴۰۲×۸۷۴ (مرجع) → z=1 و دقیقاً مثل شات مرجع
   ۲) ۳۶۰×۷۷۷ (Poco C40 واقعی) → z≈۰٫۸۹ و نسبت‌ها مثل مرجع (نه «کوچولو»)
   ۳) ۴۱۱×۹۴۳ → z≈۱
   ۴) بازیابی: ابعادِ موقتیِ بد → برمی‌گردد به z درست (نچسبد به ۰٫۵)
   ۵) فید: کارتِ ویس و ویدیو «بالای» کارت پست؛ هنگام پخش قاب اپلِ صفحه روشن
   خروجی: work/vcheck/*.png + لاگِ مقادیر */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(rootDir, 'out');
const shots = '/home/z/my-project/work/vcheck';
mkdirSync(shots, { recursive: true });
const PORT = 4185;
const BASE = `http://127.0.0.1:${PORT}`;

if (!existsSync(join(dist, 'index.html'))) {
  console.error('✗ out/index.html نیست — اول بیلد بگیر');
  process.exit(1);
}
const server = spawn('node', [join(rootDir, 'scripts', 'serve.mjs')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
await new Promise((ok) => { const t = setTimeout(ok, 6000); server.stdout.on('data', (d) => { if (String(d).includes('پیش‌نمایش')) { clearTimeout(t); ok(); } }); });

const browser = await chromium.launch();
const errors = [];
const shot = (page, name) => page.screenshot({ path: join(shots, name) });
const state = (page) => page.evaluate(() => {
  const cs = getComputedStyle(document.documentElement);
  const card = document.querySelector('.s-welcome .card');
  const sheet = document.querySelector('.s-welcome .sheet');
  const scr = document.querySelector('.screen');
  return {
    obz: document.documentElement.style.getPropertyValue('--obz') || '(خالی)',
    htmlFont: cs.fontSize,
    screen: scr ? { w: Math.round(scr.getBoundingClientRect().width), h: Math.round(scr.getBoundingClientRect().height) } : null,
    cardW: card ? Math.round(card.getBoundingClientRect().width) : null,
    sheetW: sheet ? Math.round(sheet.getBoundingClientRect().width) : null,
  };
});

try {
  /* ---------- ۱) مرجع ۴۰۲×۸۷۴ ---------- */
  let ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, colorScheme: 'dark' });
  let page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  console.log('[402×874 مرجع]', JSON.stringify(await state(page)));
  await shot(page, 'ob-402-1.png');
  await ctx.close();

  /* ---------- ۲) Poco C40 واقعی: ۳۶۰×۷۷۷ ---------- */
  ctx = await browser.newContext({ viewport: { width: 360, height: 777 }, colorScheme: 'dark' });
  page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  console.log('[360×777 گوشی]', JSON.stringify(await state(page)));
  for (let i = 0; i < 5; i++) {
    await shot(page, `ob-360-${i + 1}.png`);
    if (i < 4) { await page.click('.slide.cur .cta'); await page.waitForTimeout(1700); }
  }
  /* ---------- ۳) بازیابی از ابعادِ موقتیِ بد (شبیه‌سازی استارت سرد وب‌ویو) ---------- */
  await page.setViewportSize({ width: 320, height: 300 });
  await page.waitForTimeout(90);
  const bad = await state(page);
  await page.setViewportSize({ width: 360, height: 777 });
  await page.waitForTimeout(1600);
  const rec = await state(page);
  console.log('[موقتی بد ۳۲۰×۳۰۰]', JSON.stringify(bad));
  console.log('[بازیابی ۳۶۰×۷۷۷]', JSON.stringify(rec));

  /* ---------- ۴) فید: ویس + ویدیو + عکس — همه در گوشیِ واقعی ---------- */
  await page.evaluate(async () => {
    const idbPut = (key, blob) => new Promise((ok, no) => {
      const rq = indexedDB.open('biemza-media', 1);
      rq.onupgradeneeded = () => { const d = rq.result; if (!d.objectStoreNames.contains('media')) d.createObjectStore('media'); };
      rq.onsuccess = () => {
        const tx = rq.result.transaction('media', 'readwrite');
        tx.objectStore('media').put(blob, key);
        tx.oncomplete = () => ok(true);
        tx.onerror = () => no(tx.error);
      };
      rq.onerror = () => no(rq.error);
    });
    const wav = () => {
      const rate = 8000, n = rate;
      const buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
      const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, rate, true); v.setUint16(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
      w(36, 'data'); v.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.sin(i / 18) * 9000, true);
      return new Blob([buf], { type: '' });
    };
    /* ویدیو: رنگ‌های روشن تا در شات دیده شود */
    const canvas = document.createElement('canvas');
    canvas.width = 320; canvas.height = 180;
    const c2 = canvas.getContext('2d');
    c2.fillStyle = '#1e5bbf'; c2.fillRect(0, 0, 320, 180);
    const stream = canvas.captureStream(12);
    const rec2 = new MediaRecorder(stream);
    const chunks = [];
    rec2.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec2.start(100);
    let f = 0;
    const iv = setInterval(() => { c2.fillStyle = f++ % 2 ? '#1e5bbf' : '#e2653a'; c2.fillRect(0, 0, 320, 180); }, 80);
    await new Promise(r => setTimeout(r, 1200));
    clearInterval(iv);
    const stopped = new Promise(r => { rec2.onstop = r; });
    rec2.stop();
    await stopped;
    const vid = new Blob(chunks, { type: 'video/webm' });
    await idbPut('vtestwav', wav());
    await idbPut('vtestvid', vid);
    const now = Date.now();
    const entries = [
      { id: 'v-audio', text: 'سلام چطوری؟ امید خوب باشی این اهنگو گوش بده', mood: 'love', createdAt: now - 4000, updatedAt: now - 4000, media: [{ id: 'vtestwav', kind: 'audio', label: 'اهنگ تست', size: 8044, ms: 1000 }] },
      { id: 'v-vid', text: 'خاطرهٔ ویدیودار', mood: 'joy', createdAt: now - 6000, updatedAt: now - 6000, media: [{ id: 'vtestvid', kind: 'video', label: 'ویدیو تست', size: vid.size, ms: 1200 }] },
    ];
    localStorage.setItem('bm-entries', JSON.stringify(entries));
    localStorage.setItem('bm-settings', JSON.stringify({ theme: 'dark', cal: 'greg', onboarded: true }));
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(1400);
  const place = await page.evaluate(() => {
    const ew = [...document.querySelectorAll('.ewrap')].map(w => ({
      order: [...w.children].map(c => c.className.split(' ')[0]).join(' → '),
      audioInsidePost: !!(w.querySelector('.acard') && w.querySelector('.acard').closest('.post')),
      videoInsidePost: !!(w.querySelector('.vcard') && w.querySelector('.vcard').closest('.post')),
    }));
    return ew;
  });
  console.log('[ترتیب اجزای پست‌ها]', JSON.stringify(place));
  await shot(page, 'feed-rest.png');
  /* پخش ویس → قاب اپلِ صفحه */
  await page.click('.acard .ac-play');
  await page.waitForTimeout(900);
  const audioPlay = await page.evaluate(() => ({
    playing: document.documentElement.dataset.playing === '1',
    border: !!document.querySelector('.ai-border'),
    orb: !!document.querySelector('.ac-orb.run'),
  }));
  console.log('[پخش ویس]', JSON.stringify(audioPlay));
  await shot(page, 'feed-audio-playing.png');
  await page.click('.acard .ac-play');
  await page.waitForTimeout(500);
  console.log('[توقف ویس → قاب خاموش؟]', await page.evaluate(() => document.documentElement.dataset.playing !== '1'));
  /* پخش ویدیو */
  await page.click('.vcard .vc-big');
  await page.waitForFunction(() => { const v = document.querySelector('.vcard video'); return v && !v.paused; }, { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(900);
  console.log('[پخش ویدیو]', JSON.stringify(await page.evaluate(() => ({ playing: document.documentElement.dataset.playing === '1', paused: document.querySelector('.vcard video')?.paused }))));
  await shot(page, 'feed-video-playing.png');
  await ctx.close();

  /* ---------- ۵) ۴۱۱×۹۴۳ ---------- */
  ctx = await browser.newContext({ viewport: { width: 411, height: 943 }, colorScheme: 'dark' });
  page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  console.log('[411×943]', JSON.stringify(await state(page)));
  await shot(page, 'ob-411-1.png');
  await ctx.close();
} finally {
  await browser.close();
  server.kill();
}
if (errors.length) { console.log('✗ خطاها:\n' + errors.join('\n')); process.exit(1); }
console.log('✓ بررسی چشمی کامل شد — شات‌ها در ' + shots);
