#!/usr/bin/env node
/* BiEmza — تستِ باندل اپ (out/ ساخته‌شده با TARGET=app):
   ۱) باز شدن اپ = خودِ دفترچهٔ خاطرات (آنبوردینگ) — نه لندینگ
   ۲) هیچ متن/ناوبری/صفحه‌ای از لندینگ داخل اپ نیست
   ۳) دکمه‌های آیکونی aria-label دارند
   ۴) بعد از آنبوردینگ، تایم‌لاین اپ می‌آید
   ۵) استیکرِ سفارشی در پنجرهٔ کارتیِ فیلتر حس دیده می‌شود
   ۶) رسانه‌ها داخل اپ باز می‌شوند (عکس در بینندهٔ زوم‌دار؛ بدون window.open)
   ۷) ویس با اورب سیال + قهوه‌وشیر پخش می‌شود؛ کارتِ پخش «بالای» کارت پست است (با تشخیص MIME)
   ۸) ویدیو با کارت اختصاصی پخش می‌شود
   ۹) صفحه‌های لندینگ در باندل اپ وجود ندارند (۴۰۴ می‌شوند)
   اجرا: npm run build:app && npm run test:app */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(rootDir, 'out');
const PORT = 4184;
const BASE = `http://127.0.0.1:${PORT}`;

/* out/ باید بیلدِ اپ باشد؛ اگر سایت داخلش است، زودتر خطا بده */
if (!existsSync(join(dist, 'index.html'))) {
  console.error('✗ out/index.html نیست — اول بیلد بگیر: npm run build:app');
  process.exit(1);
}
const index = readFileSync(join(dist, 'index.html'), 'utf8');
if (index.includes('زندگی‌ات، ورق به ورق') || !index.includes('class="screen"')) {
  console.error('✗ out/ بیلدِ «سایت» است نه اپ — اول: npm run build:app');
  process.exit(1);
}
/* نشتی در سطح فایل — حتی یک صفحهٔ لندینگ هم نباشد */
const leaked = ['about', 'contact', 'download', 'features', 'shots', 'privacy-policy', 'terms', 'app']
  .filter((d) => existsSync(join(dist, d)));
if (leaked.length) {
  console.error('✗ صفحه‌های لندینگ داخل باندل اپ نشت کرده‌اند: ' + leaked.join(', '));
  process.exit(1);
}
console.log('✓ فایل‌ها: باندل اپ تمیز است — هیچ صفحهٔ لندینگی داخلش نیست');

const server = spawn('node', [join(rootDir, 'scripts', 'serve.mjs')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
await new Promise((ok) => { const t = setTimeout(ok, 6000); server.stdout.on('data', (d) => { if (String(d).includes('پیش‌نمایش')) { clearTimeout(t); ok(); } }); });

const browser = await chromium.launch();
const errors = [];
let pass = 0, fail = 0;
const check = (ok, msg) => { if (ok) { pass++; } else { fail++; errors.push(msg); console.log('  ✗ ' + msg); } };

try {
  const ctx = await browser.newContext({ viewport: { width: 402, height: 874 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push('console: ' + m.text()); });

  /* ۱) ریشه = خود اپ با آنبوردینگ */
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  const body = await page.evaluate(() => document.body.innerText);
  check(!!(await page.$('.ob')), 'آنبوردینگ (.ob) در ریشهٔ اپ باز نشد');
  check(body.includes('شروع کنیم'), 'متنِ آنبوردینگ («شروع کنیم») پیدا نشد');

  /* ۲) هیچ چیزی از لندینگ داخل اپ نیست */
  check(!body.includes('زندگی‌ات، ورق به ورق'), 'متنِ هیروی لندینگ داخل اپ نشت کرده!');
  check(!body.includes('دریافت بی‌امضا'), 'دکمهٔ «دریافت بی‌امضا»ی لندینگ داخل اپ است!');
  const siteUI = await page.evaluate(() => ({
    nav: !!document.querySelector('.nav'),
    fnav: !!document.querySelector('.f-nav'),
    ghost: !!document.querySelector('.ghost-wrap'),
    landingLinks: [...document.querySelectorAll('a[href]')]
      .map((a) => a.getAttribute('href') || '')
      .filter((h) => /^\/(download|features|shots|about|contact|privacy-policy|terms|app)(\/|$)/.test(h.replace(/\/BiEmza(?=\/)/, ''))),
  }));
  check(!siteUI.nav, 'ناوبری سایت (.nav) داخل اپ است!');
  check(!siteUI.fnav, 'فوترِ سایت (.f-nav) داخل اپ است!');
  check(!siteUI.ghost, 'تیترِ سایه‌دار لندینگ (.ghost-wrap) داخل اپ است!');
  check(siteUI.landingLinks.length === 0, 'لینک به صفحه‌های لندینگ داخل اپ: ' + siteUI.landingLinks.join(', '));

  /* ۳) دکمه‌های آیکونی باید aria-label داشته باشند */
  const unlabeled = await page.$$eval('button', (bs) => bs.filter((b) => !b.getAttribute('aria-label') && !b.textContent.trim()).length);
  check(unlabeled === 0, `${unlabeled} دکمهٔ بدون aria-label`);

  /* ۴) بعد از آنبوردینگ، تایم‌لاین اپ می‌آید — همچنان بدون لندینگ */
  await page.evaluate(() => { localStorage.setItem('bm-settings', JSON.stringify({ theme: 'dark', cal: 'greg', onboarded: true })); });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const after = await page.evaluate(() => ({
    ob: !!document.querySelector('.ob'),
    screen: !!document.querySelector('.screen'),
    body: document.body.innerText,
  }));
  check(!after.ob, 'بعد از آنبوردینگ، صفحهٔ آنبوردینگ هنوز هست');
  check(!!after.screen, 'پوستهٔ اپ (.screen) بعد از آنبوردینگ رندر نشد');
  check(!after.body.includes('دریافت بی‌امضا') && !after.body.includes('خانه'), 'لندینگ بعد از آنبوردینگ داخل اپ دیده می‌شود!');

  /* ۵) برچسب سفارشی (استیکر) — در سازنده ساخته می‌شود و در پنجرهٔ کارتیِ فیلتر هم می‌آید */
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.click('.fab');
  await page.waitForTimeout(700);
  await page.click('.madd');
  await page.fill('.mf-emoji', '🚀');
  await page.fill('.mf-name', 'ماموریت');
  await page.click('.mf-ok');
  await page.waitForTimeout(400);
  const chipInComposer = await page.evaluate(() => [...document.querySelectorAll('.moods .mchip span')].some(s => s.textContent === 'ماموریت'));
  check(chipInComposer, 'برچسبِ تازه در سازنده ظاهر نشد');
  await page.fill('.ta', 'خاطره با برچسب تازه');
  await page.click('.send');
  await page.waitForTimeout(1700);
  await page.click('button[aria-label="فیلتر حس"]');
  await page.waitForTimeout(500);
  const stickerWin = await page.evaluate(() => {
    const win = document.querySelector('.moodwin');
    const chips = win ? [...win.querySelectorAll('.mchip span')].map(s => s.textContent) : [];
    return {
      open: !!win,
      hasNew: chips.includes('ماموریت'),
      gridScroll: win ? getComputedStyle(win.querySelector('.mw-grid')).overflowY : '',
    };
  });
  check(stickerWin.open, 'پنجرهٔ کارتیِ فیلتر حس باز نشد');
  check(stickerWin.hasNew, 'استیکرِ تازه داخل پنجرهٔ فیلتر نیامد (بازگشتِ باگ استیکر)');
  check(stickerWin.gridScroll === 'auto', 'شبکهٔ پنجرهٔ برچسب‌ها اسکرول داخلی ندارد');
  await page.click('.mw-x');
  await page.waitForTimeout(600);
  check(await page.evaluate(() => !document.querySelector('.moodwin')), 'پنجرهٔ فیلتر با دکمهٔ بسته نمی‌شود');

  /* ۶) رسانه داخل اپ — آماده‌سازی: WAV بدون type (تست sniff) + عکس PNG */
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
    /* WAV یک‌ثانیه‌ای — Blob عمداً بدون type تا تشخیص خودکار تست شود */
    const wav = () => {
      const rate = 8000, n = rate;
      const buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
      const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
      w(36, 'data'); v.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.sin(i / 18) * 9000, true);
      return new Blob([buf], { type: '' });
    };
    const pngB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const png = Uint8Array.from(atob(pngB64), c => c.charCodeAt(0));
    await idbPut('mtestpng', new Blob([png], { type: '' }));
    await idbPut('mtestwav', wav());
    const now = Date.now();
    const entries = [
      { id: 'e-audio', text: 'خاطرهٔ ویس‌دار', mood: 'love', createdAt: now - 4000, updatedAt: now - 4000, media: [{ id: 'mtestwav', kind: 'audio', label: 'ویس تست', size: 8044, ms: 1000 }] },
      { id: 'e-photo', text: 'خاطرهٔ عکس‌دار', mood: 'sun', createdAt: now - 5000, updatedAt: now - 5000, media: [{ id: 'mtestpng', kind: 'photo', label: 'عکس تست', size: png.length, ms: 0 }] },
    ];
    localStorage.setItem('bm-entries', JSON.stringify(entries));
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(900);

  /* عکس → بینندهٔ درون‌اپ؛ هیچ window.open‌ای نباید زده شود */
  await page.evaluate(() => { window.__openCalls = 0; window.open = () => { window.__openCalls++; return null; }; });
  await page.click('.mthumb');
  await page.waitForTimeout(600);
  const viewerOk = await page.evaluate(() => ({
    open: !!document.querySelector('.mvov'),
    img: !!document.querySelector('.mvov .mv-img'),
    opens: window.__openCalls,
  }));
  check(viewerOk.open && viewerOk.img, 'بینندهٔ درون‌اپ عکس باز نشد');
  check(viewerOk.opens === 0, 'برای باز کردن عکس از window.open استفاده شد (همان باگِ متنِ خام)!');
  await page.click('.mv-x');
  await page.waitForTimeout(500);
  check(await page.evaluate(() => !document.querySelector('.mvov')), 'بینندهٔ رسانه با دکمه بسته نمی‌شود');

  /* ویس → کارت صدا (بالای کارت پست): MIME درست + اورب + قهوه‌وشیر */
  check(!!(await page.$('.acard')), 'کارت صدا (اورب + قهوه‌وشیر) رندر نشد');
  const place = await page.evaluate(() => {
    const a = document.querySelector('.acard');
    const p = a && a.closest('.post');
    return { notInside: !p, above: !!(a && a.parentElement && a.parentElement.classList.contains('m-above')) };
  });
  check(place.notInside && place.above, 'کارت پخش ویس باید بیرون از کارت پست و بالای آن باشد');
  const mime = await page.evaluate(async () => {
    const a = document.querySelector('.acard audio');
    if (!a || !a.getAttribute('src')) return '(بدون src)';
    return (await (await fetch(a.getAttribute('src'))).blob()).type;
  });
  check(mime === 'audio/wav', 'نوع MIME فایل صوتی درست تشخیص داده نشد: ' + mime);
  await page.click('.acard .ac-play');
  await page.waitForTimeout(700);
  const playingOk = await page.evaluate(() => ({
    orb: !!document.querySelector('.ac-orb.run'),
    vol: !!document.querySelector('.acard .coffee-milk'),
  }));
  check(playingOk.orb, 'اورب سیال در حالت پخش فعال نشد');
  check(playingOk.vol, 'اسلایدر قهوه‌وشیرِ صدا پیدا نشد');

  /* ۷) ویدیو → کارت ویدیو (بالای کارت پست): پوستر + پخش (وب‌ام ضبط‌شده با MediaRecorder) */
  const vidSize = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 64;
    const c2 = canvas.getContext('2d');
    c2.fillStyle = '#2a6fe6'; c2.fillRect(0, 0, 64, 64);
    const stream = canvas.captureStream(12);
    const rec = new MediaRecorder(stream);
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.start(100);
    /* فریم‌ها را واقعا بکشیم تا ویدیو قابل‌پخش شود */
    let f = 0;
    const iv = setInterval(() => { c2.fillStyle = f++ % 2 ? '#2a6fe6' : '#e2653a'; c2.fillRect(0, 0, 64, 64); }, 80);
    await new Promise(r => setTimeout(r, 3000));
    clearInterval(iv);
    const stopped = new Promise(r => { rec.onstop = r; });
    rec.stop();
    await stopped;
    const blob = new Blob(chunks, { type: 'video/webm' });
    await new Promise((ok, no) => {
      const rq = indexedDB.open('biemza-media', 1);
      rq.onsuccess = () => {
        const tx = rq.result.transaction('media', 'readwrite');
        tx.objectStore('media').put(blob, 'mtestvid');
        tx.oncomplete = () => ok(true);
        tx.onerror = () => no(tx.error);
      };
      rq.onerror = () => no(rq.error);
    });
    const es = JSON.parse(localStorage.getItem('bm-entries') || '[]');
    es.unshift({ id: 'e-vid', text: 'خاطرهٔ ویدیودار', mood: 'joy', createdAt: Date.now(), updatedAt: Date.now(), media: [{ id: 'mtestvid', kind: 'video', label: 'ویدیو تست', size: blob.size, ms: 3000 }] });
    localStorage.setItem('bm-entries', JSON.stringify(es));
    return blob.size;
  });
  check(vidSize > 500, 'وب‌ام ضبط‌شده برای تست ویدیو خیلی کوچک است: ' + vidSize);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  check(!!(await page.$('.vcard video')), 'کارت ویدیو رندر نشد');
  const vidPlace = await page.evaluate(() => {
    const v = document.querySelector('.vcard');
    return !!(v && v.closest('.post'));
  });
  check(!vidPlace, 'کارت ویدیو نباید داخل کارت پست باشد');
  await page.click('.vc-big');
  const vidOk = await page.waitForFunction(() => {
    const v = document.querySelector('.vcard video');
    return !!v && !v.paused;
  }, { timeout: 4000 }).then(() => true).catch(() => false);
  check(vidOk, 'ویدیو پخش نشد');

  /* ۸) صفحه‌های لندینگ در باندل اپ وجود ندارند — ۴۰۴ «امضا نشده» */
  for (const r of ['/download/', '/features/', '/app/']) {
    const res = await page.goto(BASE + r, { waitUntil: 'load' });
    const txt = await page.evaluate(() => document.body.innerText);
    const is404 = (res?.status() === 404 || !res?.status()) && txt.includes('امضا نشده');
    check(is404, `${r} در باندل اپ باید ۴۰۴ («امضا نشده») باشد`);
  }
  await ctx.close();
} catch (e) {
  fail++; errors.push('استثنا: ' + e.message);
} finally {
  await browser.close();
  server.kill();
}

const realErrors = errors.filter((e) => !e.startsWith('pageerror:') && !e.startsWith('console:'));
if (realErrors.length || fail) {
  console.log(`\nاپ: ${pass} تیک ✓ / ${fail} خطا`);
  console.log('\nخطاها:');
  errors.slice(0, 20).forEach((e) => console.log(' -', e));
  process.exit(1);
}
console.log(`\nاپ: ${pass} تیک ✓ / ۰ خطا — باندل اپ فقط خودِ اپ است، بدون هیچ اثری از لندینگ.`);
