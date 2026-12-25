/* ---------- ابزارهای مشترک بی‌امضا (TypeScript) ----------
   اعداد فارسی، زمان نسبی، تاریخ شمسی/میلادی، حافظه، خروجی و اشتراک‌گذاری
   لایهٔ ذخیره‌سازی: در اپ تاوری از fs پلاگین Tauri، در مرورگر از localStorage */

/* پاسخگوی خطا — مرحلهٔ ۲: این ماژول (بخشی از باندل اصلی) ارزیابی شد */
if (typeof window !== 'undefined' && (window as unknown as { __bmS?: (n: string) => void }).__bmS) {
  (window as unknown as { __bmS: (n: string) => void }).__bmS('2');
}

export type Cal = 'greg' | 'jalali';
export type ThemeName = 'dark' | 'light';
export type MediaKind = 'photo' | 'video' | 'audio';

export interface Mood {
  id: string;
  emoji: string;
  label: string;
  cls: string;
  grad: string;
  custom?: boolean;
}

export interface MediaItem {
  id: string;
  kind: MediaKind;
  label: string;
  size: number;
  ms: number;
}

export interface Entry {
  id: string;
  text: string;
  mood: string;
  createdAt: number;
  updatedAt: number;
  media?: MediaItem[];
}

export interface Settings {
  theme: ThemeName;
  cal: Cal;
  onboarded: boolean;
}

export const rm: boolean =
  typeof matchMedia !== 'undefined' &&
  matchMedia('(prefers-reduced-motion: reduce)').matches;
export const D = rm ? 0 : 1; // ضریب مدت انیمیشن‌ها

/* عدد → رقم فارسی */
export const fa = (n: number | string): string =>
  String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]);

/* مراقبت: اگر متن حال خیلی بد داشت، پیام همدردانه نشان بده */
export const heavy = (t: string): boolean =>
  /بمیر|خودکش|نمی\u200c?کشم|تمومش کنم/.test(t);

/* زمان نسبی */
export const ago = (t: number): string => {
  const s = Math.max(0, (Date.now() - t) / 1000);
  const m = (s / 60) | 0, h = (s / 3600) | 0, d = (s / 86400) | 0;
  if (s < 60) return 'همین الان';
  if (m < 60) return fa(m) + ' دقیقه پیش';
  if (h < 24) return fa(h) + ' ساعت پیش';
  if (d < 7) return fa(d) + ' روز پیش';
  if (d < 31) return fa(Math.round(d / 7)) + ' هفته پیش';
  return fmtDate(t, 'jalali');
};

/* ---------- تقویم جلالی (الگوریتم استاندارد jalaali، بدون وابستگی) ---------- */
const div = (a: number, b: number) => ~~(a / b);
const mod = (a: number, b: number) => a - ~~(a / b) * b;
const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];

function jalCal(jy: number) {
  const bl = BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14, jp = BREAKS[0], jm = 0, jump = 0, leap = 0, n = 0;
  for (let i = 1; i < bl; i += 1) {
    jm = BREAKS[i]; jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, gy, march };
}
const g2d = (gy: number, gm: number, gd: number) => {
  let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
};
const d2g = (jdn: number) => {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
};

export interface Jalali { jy: number; jm: number; jd: number }

function toJalali(date: Date): Jalali {
  const gy = date.getFullYear(), gm = date.getMonth() + 1, gd = date.getDate();
  const jdn = g2d(gy, gm, gd);
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(r.gy, 3, r.march);
  let k = jdn - jdn1f, jm, jd;
  if (k >= 0) {
    if (k <= 185) { jm = 1 + div(k, 31); jd = mod(k, 31) + 1; return { jy, jm, jd }; }
    k -= 186;
  } else { jy -= 1; k += 179; if (jalCal(jy).leap === 1) k += 1; }
  jm = 7 + div(k, 30); jd = mod(k, 30) + 1;
  return { jy, jm, jd };
}

export const FA_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export const GE_MONTHS = ['ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن', 'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر'];
export const FA_WEEKS = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه']; // index = Date.getDay()

/* تاریخ خوانا: «شنبه، ۲۸ آذر ۱۴۰۵» یا «شنبه، ۱۹ دسامبر ۲۰۲۶» */
export function fmtDate(ts: number, cal: Cal): string {
  const d = new Date(ts);
  const wd = FA_WEEKS[d.getDay()];
  if (cal === 'jalali') {
    const j = toJalali(d);
    return `${wd}، ${fa(j.jd)} ${FA_MONTHS[j.jm - 1]} ${fa(j.jy)}`;
  }
  return `${wd}، ${fa(d.getDate())} ${GE_MONTHS[d.getMonth()]} ${fa(d.getFullYear())}`;
}
export const jalaliOf = (ts: number): Jalali => toJalali(new Date(ts));

/* ---------- حس‌ها (۶ حس با گرادیان) ---------- */
export const MOODS: Mood[] = [
  { id: 'sun',   emoji: '☀️', label: 'آفتابی',    cls: 'k1', grad: 'linear-gradient(170deg,#ffc04d,#f08a1d)' },
  { id: 'love',  emoji: '❤️', label: 'عاشقانه',   cls: 'k6', grad: 'linear-gradient(170deg,#ff9aa2,#ee5468)' },
  { id: 'joy',   emoji: '🤩', label: 'پرانرژی',    cls: 'k4', grad: 'linear-gradient(170deg,#c9a7ff,#7b4fe0)' },
  { id: 'rain',  emoji: '🌧', label: 'ابری',       cls: 'k3', grad: 'linear-gradient(170deg,#56b7ff,#2a6fe6)' },
  { id: 'hug',   emoji: '🫂', label: 'دلتنگ',     cls: 'k5', grad: 'linear-gradient(170deg,#6fe3c1,#14a086)' },
  { id: 'sleep', emoji: '😴', label: 'خواب‌آلود',  cls: 'k2', grad: 'linear-gradient(170deg,#cfd1d9,#8d909c)' },
];

/* کشِ هم‌زمانِ برچسب‌های سفارشی — moodOf در رندر کارت‌ها استفاده می‌شود */
let _customCache: Mood[] = [];
export const setCustomMoodsCache = (list: Mood[]) => { _customCache = Array.isArray(list) ? list : []; };
export const moodOf = (id: string): Mood =>
  MOODS.find(m => m.id === id) || _customCache.find(m => m.id === id) || MOODS[0];

/* ---------- حس‌های سفارشی کاربر — ساخت/ویرایش/حذف/جابه‌جایی ---------- */
const MK = 'bm-moods';
export const MOOD_GRADS = [
  'linear-gradient(170deg,#ffc04d,#f08a1d)',
  'linear-gradient(170deg,#ff9aa2,#ee5468)',
  'linear-gradient(170deg,#c9a7ff,#7b4fe0)',
  'linear-gradient(170deg,#56b7ff,#2a6fe6)',
  'linear-gradient(170deg,#6fe3c1,#14a086)',
  'linear-gradient(170deg,#cfd1d9,#8d909c)',
  'linear-gradient(170deg,#ffb59d,#e2653a)',
];
export const MAX_CUSTOM_MOODS = 6;

export const uid = (): string =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const newCustomMood = (label: string, emoji: string, gi: number): Mood => ({
  id: 'c' + uid(), emoji: (emoji || '✦').slice(0, 3), label: label.trim().slice(0, 18),
  grad: MOOD_GRADS[gi % MOOD_GRADS.length], cls: 'kx', custom: true,
});

/* ---------- حافظهٔ دستگاه (فقط همین دستگاه — بدون هیچ سروری) ----------
   در تاوری: فایل‌های JSON در appDataDir (fs پلاگین Tauri)
   در مرورگر: localStorage — همان کلیدهای همیشگی bm-* */
const EK = 'bm-entries', SK = 'bm-settings';
const DEF_SETTINGS: Settings = { theme: 'dark', cal: 'greg', onboarded: false };
/* نسخهٔ خوانا برای مصرف بیرونِ ماژول (ضامن ضدصفحهٔ خالی در DiaryApp) */
export const defaultSettings = (): Settings => ({ ...DEF_SETTINGS });

const isTauri = (): boolean =>
  typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

/* ذخیره‌ساز مشترک: تابع sync در برابر async — در تاوری fs async است،
   پس این لایه همیشه async است و صدا زننده‌ها منتظر می‌مانند */
import { store } from './storage';
export const loadSettings = async (): Promise<Settings> => {
  try {
    const raw = await store.get(SK);
    return { ...DEF_SETTINGS, ...(raw ? JSON.parse(raw) : {}) };
  } catch { return { ...DEF_SETTINGS }; }
};
export const saveSettings = async (s: Settings): Promise<void> => {
  try { await store.set(SK, JSON.stringify(s)); } catch {}
};

export const loadEntries = async (): Promise<Entry[]> => {
  try {
    const raw = await store.get(EK);
    const a = raw ? JSON.parse(raw) : [];
    return Array.isArray(a) ? a.slice().sort((x, y) => y.createdAt - x.createdAt) : [];
  } catch { return []; }
};
export const saveEntries = async (a: Entry[]): Promise<void> => {
  try { await store.set(EK, JSON.stringify(a)); } catch {}
};

export const loadCustomMoods = async (): Promise<Mood[]> => {
  try {
    const raw = await store.get(MK);
    const a = raw ? JSON.parse(raw) : [];
    return Array.isArray(a) ? a.filter((m: Mood) => m && m.id && m.label).map((m: Mood) => ({ ...m, custom: true })) : [];
  } catch { return []; }
};
export const saveCustomMoods = async (a: Mood[]): Promise<void> => {
  try { await store.set(MK, JSON.stringify((a || []).slice(0, MAX_CUSTOM_MOODS))); } catch {}
};
export const allMoods = async (): Promise<Mood[]> => [...MOODS, ...(await loadCustomMoods())];

export async function addEntry(text: string, mood: string, media: MediaItem[]): Promise<Entry> {
  const e: Entry = { id: uid(), text, mood, createdAt: Date.now(), updatedAt: Date.now() };
  if (media && media.length) e.media = media;
  const a = await loadEntries(); a.unshift(e); await saveEntries(a);
  return e;
}
export async function updateEntry(id: string, patch: Partial<Entry>): Promise<Entry | null> {
  const a = await loadEntries(); const e = a.find(x => x.id === id);
  if (!e) return null;
  Object.assign(e, patch, { updatedAt: Date.now() }); await saveEntries(a);
  return e;
}
export async function removeEntry(id: string): Promise<void> {
  const a = await loadEntries();
  const e = a.find(x => x.id === id);
  if (e && e.media) e.media.forEach(m => { void mediaDel(m.id); });
  await saveEntries(a.filter(x => x.id !== id));
}

/* ---------- پیوست‌های رسانه‌ای (عکس/ویدیو/ویس) ----------
   تاوری: فایل بایت‌ها در appDataDir/media (fs پلاگین)
   مرورگر: Blob در IndexedDB — همان طرح قبلی وب
   kind راهنمای تشخیص MIME است (وبم صدا/تصویر امضای یکسان دارند) */
export const mediaPut = async (key: string, blob: Blob): Promise<void> => store.mediaPut(key, blob);
export const mediaGet = async (key: string, kind?: MediaKind): Promise<Blob | null> => store.mediaGet(key, kind);
export const mediaDel = async (key: string): Promise<void> => { try { await store.mediaDel(key); } catch {} };

/* URL اشیای رسانه برای نمایش — با کش */
const _urls: Record<string, string> = {};
export async function mediaURL(id: string, kind?: MediaKind): Promise<string | null> {
  if (_urls[id]) return _urls[id];
  try {
    const b = await mediaGet(id, kind);
    if (b) { _urls[id] = URL.createObjectURL(b); return _urls[id]; }
  } catch {}
  return null;
}
export const dropMediaURL = (id: string) => {
  if (_urls[id]) { URL.revokeObjectURL(_urls[id]); delete _urls[id]; }
};

/* برچسب فارسی نوع پیوست */
export const MEDIA_LABELS: Record<MediaKind, string> = { photo: 'عکس', video: 'ویدیو', audio: 'ویس' };
export const mediaSummary = (media?: MediaItem[]): string => {
  if (!media || !media.length) return '';
  const c: Record<string, number> = { photo: 0, video: 0, audio: 0 };
  media.forEach(m => { c[m.kind] = (c[m.kind] || 0) + 1; });
  return Object.entries(c).filter(([, n]) => n).map(([k, n]) => `${fa(n)} ${MEDIA_LABELS[k as MediaKind]}`).join('، ');
};

/* «امروز در گذشته‌ی تو» — خاطره‌های همین روزِ ماه در سال‌های قبل */
export const onThisDay = (entries: Entry[]): Entry[] => {
  const now = new Date();
  return entries.filter(e => {
    const d = new Date(e.createdAt);
    return d.getMonth() === now.getMonth() && d.getDate() === now.getDate() && d.getFullYear() !== now.getFullYear();
  });
};

/* جست‌وجو در متن + فیلتر حس */
export const searchEntries = async (q: string, mood: string | null): Promise<Entry[]> => {
  const t = (q || '').trim();
  return (await loadEntries()).filter(e => (!mood || e.mood === mood) && (!t || e.text.includes(t)));
};

/* خروجی متنی — با شمارش پیوست‌ها */
export function toTxt(entries: Entry[], cal: Cal): string {
  const head = 'بی‌امضا — دفتر خاطرات شخصی\nخروجی: ' + fmtDate(Date.now(), cal) + '\n' + '—'.repeat(24) + '\n\n';
  return head + entries.map(e => {
    const m = moodOf(e.mood);
    const ms = mediaSummary(e.media);
    return `[${fmtDate(e.createdAt, cal)} — ${m.emoji} ${m.label}${ms ? ' — پیوست: ' + ms : ''}]\n${e.text}\n`;
  }).join('\n');
}

/* ---------- دانلود و اشتراک‌گذاری ---------- */
export function download(name: string, blob: Blob): void {
  const u = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = u; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}

export async function shareOrDownload(name: string, blob: Blob, text: string): Promise<void> {
  /* در تاوری: نوشتن در فایل موقت + دیالوگ اشتراک سیستمی */
  if (isTauri()) {
    try {
      const { shareFile } = await import('./tauri-share');
      const r = await shareFile(name, blob, text);
      if (r === 'shared' || r === 'saved') return;
    } catch {}
  }
  try {
    const file = new File([blob], name, { type: blob.type });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'بی‌امضا', text });
      return;
    }
  } catch {}
  download(name, blob);
}

/* اشتراک‌گذاری تک‌خاطره */
export async function shareOne(e: Entry, cal: Cal): Promise<void> {
  const m = moodOf(e.mood);
  const txt = `[${fmtDate(e.createdAt, cal)} — ${m.emoji} ${m.label}]\n${e.text}\n\n— بی‌امضا`;
  await shareOrDownload(`biemza-${e.id}.txt`, new Blob([txt], { type: 'text/plain;charset=utf-8' }), e.text);
}
