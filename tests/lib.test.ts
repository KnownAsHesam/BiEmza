/* تست منطق اپ بی‌امضا — lib.ts با لایهٔ ذخیره‌سازی mock (localStorage) */
import { describe, test, expect, beforeEach } from 'bun:test';

/* ---------- محیط مرورگر ساختگی ---------- */
const mem = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => (mem.has(k) ? mem.get(k)! : null),
  setItem: (k: string, v: string) => { mem.set(k, String(v)); },
  removeItem: (k: string) => { mem.delete(k); },
};
(globalThis as any).matchMedia = (q: string) => ({ matches: false, media: q });
(globalThis as any).indexedDB = { open: () => ({ set onsuccess(_: unknown) {}, set onerror(_: unknown) {}, set onupgradeneeded(_: unknown) {} }) };

const lib = await import('../src/lib/lib.ts');
const storage = await import('../src/lib/storage.ts');

/* ---------- عدد فارسی و متن ---------- */
describe('fa / heavy', () => {
  test('fa رقم‌ها را فارسی می‌کند', () => {
    expect(lib.fa(1405)).toBe('۱۴۰۵');
    expect(lib.fa('12')).toBe('۱۲');
  });
  test('heavy متن‌های نگران‌کننده را می‌گیرد', () => {
    expect(lib.heavy('می‌خوام خودکش کنم')).toBe(true);
    expect(lib.heavy('امروز روز خوبی بود')).toBe(false);
  });
});

/* ---------- زمان نسبی ---------- */
describe('ago', () => {
  const now = Date.now();
  test('< 60 ثانیه', () => expect(lib.ago(now - 30_000)).toBe('همین الان'));
  test('دقیقه', () => expect(lib.ago(now - 90_000)).toBe('۱ دقیقه پیش'));
  test('ساعت', () => expect(lib.ago(now - 2 * 3600_000)).toBe('۲ ساعت پیش'));
  test('روز', () => expect(lib.ago(now - 3 * 86_400_000)).toBe('۳ روز پیش'));
  test('هفته', () => expect(lib.ago(now - 14 * 86_400_000)).toBe('۲ هفته پیش'));
  test('بیشتر از یک ماه → تاریخ جلالی', () => {
    const s = lib.ago(now - 400 * 86_400_000);
    expect(s).toContain('۱۴۰');
  });
});

/* ---------- تقویم جلالی — تاریخ‌های معیار ---------- */
describe('تقویم جلالی', () => {
  const d = (y: number, m: number, day: number) => new Date(y, m - 1, day);
  test('نوروز ۱۴۰۵ = ۲۱ مارس ۲۰۲۶', () => {
    const j = lib.jalaliOf(d(2026, 3, 21).getTime());
    expect(`${j.jy}-${j.jm}-${j.jd}`).toBe('1405-1-1');
  });
  test('۲۰ دسامبر ۲۰۲۶ = ۲۹ آذر ۱۴۰۵', () => {
    const j = lib.jalaliOf(d(2026, 12, 20).getTime());
    expect(`${j.jy}-${j.jm}-${j.jd}`).toBe('1405-9-29');
  });
  test('۱۹ دسامبر ۲۰۲۶ = ۲۸ آذر ۱۴۰۵', () => {
    const j = lib.jalaliOf(d(2026, 12, 19).getTime());
    expect(`${j.jy}-${j.jm}-${j.jd}`).toBe('1405-9-28');
  });
  test('پیوستگی روزها در مرز ماه‌ها (۱۴۰۵)', () => {
    const a = lib.jalaliOf(d(2026, 10, 22).getTime());
    expect(`${a.jm}-${a.jd}`).toBe('7-30'); // ۳۰ مهر
    const b = lib.jalaliOf(d(2026, 10, 23).getTime());
    expect(`${b.jm}-${b.jd}`).toBe('8-1');   // ۱ آبان
    const c = lib.jalaliOf(d(2026, 12, 21).getTime());
    expect(`${c.jm}-${c.jd}`).toBe('9-30'); // ۳۰ آذر
    const e = lib.jalaliOf(d(2026, 12, 22).getTime());
    expect(`${e.jm}-${e.jd}`).toBe('10-1'); // ۱ دی
  });
  test('اسفند ۱۴۰۵ ۲۹ روزه است (غیر کبیسه) — نوروز ۱۴۰۶ = ۲۱ مارس ۲۰۲۷', () => {
    const lastDay = lib.jalaliOf(d(2027, 3, 20).getTime());
    expect(`${lastDay.jy}-${lastDay.jm}-${lastDay.jd}`).toBe('1405-12-29');
    const nowruz = lib.jalaliOf(d(2027, 3, 21).getTime());
    expect(`${nowruz.jy}-${nowruz.jm}-${nowruz.jd}`).toBe('1406-1-1');
  });
  test('فرمت fmtDate جلالی و میلادی', () => {
    const ts = d(2026, 12, 20).getTime();
    const gj = lib.fmtDate(ts, 'jalali');
    expect(gj).toContain('آذر');
    expect(gj).toContain('۱۴۰۵');
    const gg = lib.fmtDate(ts, 'greg');
    expect(gg).toContain('دسامبر');
    expect(gg).toContain('۲۰۲۶');
  });
});

/* ---------- حس‌ها ---------- */
describe('MOODS / moodOf', () => {
  test('۶ حس پیش‌فرض با id یکتا', () => {
    expect(lib.MOODS.length).toBe(6);
    const ids = lib.MOODS.map(m => m.id);
    expect(new Set(ids).size).toBe(6);
    lib.MOODS.forEach(m => { expect(typeof m.grad).toBe('string'); expect(m.cls).toBeTruthy(); });
  });
  test('moodOf ناشناخته → اولین حس', () => {
    expect(lib.moodOf('nope').id).toBe(lib.MOODS[0].id);
  });
  test('برچسب سفارشی از کش خوانده می‌شود', () => {
    lib.setCustomMoodsCache([{ id: 'c1', label: 'ورزش', emoji: '🏃', grad: 'g', cls: 'kx' }]);
    expect(lib.moodOf('c1').label).toBe('ورزش');
  });
});

/* ---------- ذخیره‌سازی: تنظیمات و خاطره‌ها ---------- */
describe('تنظیمات و خاطره‌ها', () => {
  beforeEach(() => { mem.clear(); });
  test('تنظیمات پیش‌فرض', async () => {
    const s = await lib.loadSettings();
    expect(s).toEqual({ theme: 'dark', cal: 'greg', onboarded: false });
  });
  test('ذخیره و بازیابی تنظیمات', async () => {
    await lib.saveSettings({ theme: 'light', cal: 'jalali', onboarded: true });
    const s = await lib.loadSettings();
    expect(s.theme).toBe('light');
    expect(s.cal).toBe('jalali');
    expect(s.onboarded).toBe(true);
  });
  test('اضافه/ویرایش/حذف خاطره + مرتب‌سازی', async () => {
    const e1 = await lib.addEntry('خاطرهٔ اول', 'sun', []);
    await new Promise(r => setTimeout(r, 5));
    const e2 = await lib.addEntry('خاطرهٔ دوم', 'rain', [{ id: 'm1', kind: 'photo', label: 'x', size: 10, ms: 0 }]);
    let all = await lib.loadEntries();
    expect(all.length).toBe(2);
    expect(all[0].id).toBe(e2.id); // جدیدتر بالاتر
    await lib.updateEntry(e1.id, { text: 'اول ویرایش‌شده' });
    all = await lib.loadEntries();
    expect(all.find(x => x.id === e1.id)!.text).toBe('اول ویرایش‌شده');
    await lib.removeEntry(e2.id);
    all = await lib.loadEntries();
    expect(all.length).toBe(1);
  });
});

/* ---------- پیوست‌ها ---------- */
describe('رسانه', () => {
  test('mediaSummary جمع‌بندی فارسی', () => {
    const s = lib.mediaSummary([
      { id: 'a', kind: 'photo', label: '', size: 0, ms: 0 },
      { id: 'b', kind: 'photo', label: '', size: 0, ms: 0 },
      { id: 'c', kind: 'audio', label: '', size: 0, ms: 0 },
    ]);
    expect(s).toBe('۲ عکس، ۱ ویس');
  });
  test('mediaSummary خالی → رشتهٔ خالی', () => {
    expect(lib.mediaSummary([])).toBe('');
    expect(lib.mediaSummary(undefined)).toBe('');
  });
});

/* ---------- جست‌وجو، امروز در گذشته، خروجی ---------- */
describe('جست‌وجو و خروجی', () => {
  beforeEach(() => { mem.clear(); });
  test('searchEntries متن + فیلتر حس', async () => {
    await lib.addEntry('کافه و بارون', 'rain', []);
    await lib.addEntry('باشگاه ورزش', 'sun', []);
    const r1 = await lib.searchEntries('بارون', null);
    expect(r1.length).toBe(1);
    const r2 = await lib.searchEntries('', 'sun');
    r2.forEach(e => expect(e.mood).toBe('sun'));
  });
  test('onThisDay فقط سال‌های گذشته', () => {
    const lastYear = new Date();
    lastYear.setFullYear(lastYear.getFullYear() - 1);
    const es = [{ id: 'a', text: 'x', mood: 'sun', createdAt: lastYear.getTime(), updatedAt: 0 }, { id: 'b', text: 'y', mood: 'sun', createdAt: Date.now(), updatedAt: 0 }];
    const otd = lib.onThisDay(es);
    expect(otd.length).toBe(1);
  });
  test('toTxt سرصفحه و بدنه دارد', async () => {
    await lib.addEntry('خاطرهٔ تست', 'love', []);
    const es = await lib.loadEntries();
    const txt = lib.toTxt(es, 'greg');
    expect(txt).toContain('بی‌امضا');
    expect(txt).toContain('خاطرهٔ تست');
  });
});

/* ---------- برچسب‌های سفارشی ---------- */
describe('برچسب‌های سفارشی', () => {
  beforeEach(() => { mem.clear(); });
  test('ساخت با گرادیان معتبر و id یکتا', () => {
    const m = lib.newCustomMood('ورزش', '🏃', 2);
    expect(m.id.startsWith('c')).toBe(true);
    expect(m.grad).toBe(lib.MOOD_GRADS[2]);
    expect(m.custom).toBe(true);
  });
  test('محدودیت ۶ تایی هنگام ذخیره', async () => {
    const list = [];
    for (let i = 0; i < 8; i++) list.push(lib.newCustomMood('x' + i, '', i));
    await lib.saveCustomMoods(list);
    const back = await lib.loadCustomMoods();
    expect(back.length).toBe(lib.MAX_CUSTOM_MOODS);
  });
});

/* ---------- تشخیص نوع فایل از امضای بایت‌ها (رفعِ باز شدن رسانه به‌شکل متن خام) ---------- */
describe('sniffMime — امضای بایت‌ها', () => {
  const u8 = (...bytes: number[]) => new Uint8Array(bytes);
  test('JPEG', () => expect(storage.sniffMime(u8(0xFF, 0xD8, 0xFF, 0xE0))).toBe('image/jpeg'));
  test('PNG', () => expect(storage.sniffMime(u8(0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A))).toBe('image/png'));
  test('GIF', () => expect(storage.sniffMime(u8(0x47, 0x49, 0x46, 0x38, 0x39, 0x61))).toBe('image/gif'));
  test('WEBP', () => expect(storage.sniffMime(u8(0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50))).toBe('image/webp'));
  test('MP4 (ftyp)', () => expect(storage.sniffMime(u8(0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6D, 0x70, 0x34))).toBe('video/mp4'));
  test('WEBM بدون kind → ویدیو', () => expect(storage.sniffMime(u8(0x1A, 0x45, 0xDF, 0xA3))).toBe('video/webm'));
  test('WEBM با kind=audio → صدا', () => expect(storage.sniffMime(u8(0x1A, 0x45, 0xDF, 0xA3), 'audio')).toBe('audio/webm'));
  test('WAV', () => expect(storage.sniffMime(u8(0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x41, 0x56, 0x45))).toBe('audio/wav'));
  test('MP3 با ID3', () => expect(storage.sniffMime(u8(0x49, 0x44, 0x33, 0x04))).toBe('audio/mpeg'));
  test('MP3 خام', () => expect(storage.sniffMime(u8(0xFF, 0xFB, 0x90, 0x00))).toBe('audio/mpeg'));
  test('OGG', () => expect(storage.sniffMime(u8(0x4F, 0x67, 0x67, 0x53))).toBe('audio/ogg'));
  test('ناشناخته', () => expect(storage.sniffMime(u8(0x00, 0x01, 0x02))).toBe('application/octet-stream'));
});
