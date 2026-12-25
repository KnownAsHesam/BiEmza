/* ---------- لایهٔ ذخیره‌سازی بی‌امضا (TypeScript) ----------
   تاوری: fs پلاگین Tauri — JSONهای bm-* و Blobهای رسانه در appDataDir
   مرورگر: localStorage (bm-*) و IndexedDB (رسانه) — همان طرح قبلی وب */

export type MediaKindHint = 'photo' | 'video' | 'audio';

export interface Store {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  mediaPut(key: string, blob: Blob): Promise<void>;
  mediaGet(key: string, kind?: MediaKindHint): Promise<Blob | null>;
  mediaDel(key: string): Promise<void>;
}

/* ---------- تشخیص نوع فایل از امضای بایت‌ها (magic bytes) ----------
   در تاوری فایل بدون پسوند ذخیره می‌شود و Blob بدون type ساخته می‌شد؛
   نتیجه: blob URL بدون MIME → WebView بایت‌های خام را به‌شکل متنِ
   نامفهوم (ICC_PROFILE و…) نشان می‌داد. حالا نوع از خود فایل خوانده می‌شود. */
export function sniffMime(u8: Uint8Array, kind?: MediaKindHint): string {
  const b = u8;
  const ascii = (s: string, off = 0) =>
    s.split('').every((c, i) => off + i < b.length && b[off + i] === c.charCodeAt(0));
  const starts = (arr: number[]) => arr.every((v, i) => b[i] === v);
  /* عکس‌ها */
  if (starts([0xFF, 0xD8, 0xFF])) return 'image/jpeg';
  if (starts([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])) return 'image/png';
  if (starts([0x47, 0x49, 0x46, 0x38])) return 'image/gif';
  if (starts([0x52, 0x49, 0x46, 0x46]) && ascii('WEBP', 8)) return 'image/webp';
  if (starts([0x42, 0x4D])) return 'image/bmp';
  /* ویدیوها */
  if (b.length >= 8 && ascii('ftyp', 4)) return 'video/mp4';
  if (ascii('RIFF') && ascii('AVI ', 8)) return 'video/x-msvideo';
  if (starts([0x1A, 0x45, 0xDF, 0xA3])) {
    /* Matroska/WEBM — صدا و تصویر امضای یکسانی دارند؛ از kind راهنما می‌گیریم */
    return kind === 'audio' ? 'audio/webm' : 'video/webm';
  }
  /* صداها */
  if (ascii('RIFF') && ascii('WAVE', 8)) return 'audio/wav';
  if (ascii('OggS')) return 'audio/ogg';
  if (ascii('fLaC')) return 'audio/flac';
  if (ascii('ID3') || (b[0] === 0xFF && (b[1] & 0xE0) === 0xE0)) return 'audio/mpeg';
  return 'application/octet-stream';
}

/* Blob با تضمین type — اگر type خالی است از بایت‌ها بو می‌کشیم */
const typedBlob = async (blob: Blob | null, kind?: MediaKindHint): Promise<Blob | null> => {
  if (!blob) return null;
  if (blob.type) return blob;
  try {
    const head = new Uint8Array(await blob.slice(0, 16).arrayBuffer());
    const t = sniffMime(head, kind);
    return t === 'application/octet-stream' ? blob : new Blob([blob], { type: t });
  } catch { return blob; }
};

export const isTauri = (): boolean =>
  typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

/* ---------- پیاده‌سازی مرورگر ---------- */
const browserStore: Store = {
  async get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  async set(key, value) { try { localStorage.setItem(key, value); } catch {} },
  async mediaPut(key, blob) { await idbPut(key, blob); },
  async mediaGet(key, kind) { return await typedBlob(await idbGet(key), kind); },
  async mediaDel(key) { try { await idbDel(key); } catch {} },
};

/* IndexedDB — فقط برای Blobهای رسانه (همان طرح قبلی) */
const MDB = 'biemza-media', MSTORE = 'media';
let _mdb: Promise<IDBDatabase> | null = null;
function mediaDb(): Promise<IDBDatabase> {
  if (_mdb) return _mdb;
  _mdb = new Promise((ok, no) => {
    const rq = indexedDB.open(MDB, 1);
    rq.onupgradeneeded = () => { const d = rq.result; if (!d.objectStoreNames.contains(MSTORE)) d.createObjectStore(MSTORE); };
    rq.onsuccess = () => ok(rq.result);
    rq.onerror = () => no(rq.error);
  });
  return _mdb;
}
const mTx = (mode: IDBTransactionMode, fn: (st: IDBObjectStore) => IDBRequest): Promise<unknown> =>
  mediaDb().then(db => new Promise((ok, no) => {
    const tx = db.transaction(MSTORE, mode);
    const rq = fn(tx.objectStore(MSTORE));
    tx.oncomplete = () => ok(rq && rq.result);
    tx.onerror = () => no(tx.error);
  }));
const idbPut = (key: string, blob: Blob) => mTx('readwrite', st => st.put(blob, key));
const idbGet = async (key: string): Promise<Blob | null> => ((await mTx('readonly', st => st.get(key))) as Blob) || null;
const idbDel = (key: string) => mTx('readwrite', st => st.delete(key));

/* ---------- پیاده‌سازی تاوری (fs پلاگین) ----------
   مسیر پایه: appDataDir — JSONها در ریشه، رسانه‌ها در media/
   این ماژول فقط داخل اپ تاوری لود می‌شود (import داینامیک) */
async function tauriStore(): Promise<Store> {
  const { BaseDirectory, mkdir, exists, readTextFile, writeTextFile, remove, writeFile, readFile } = await import('@tauri-apps/plugin-fs');
  const { appDataDir, join } = await import('@tauri-apps/api/path');

  const dir = await appDataDir();
  const mediaDir = await join(dir, 'media');

  const ensureDir = async () => {
    try { if (!(await exists(mediaDir))) await mkdir(mediaDir, { recursive: true }); } catch {}
  };

  const fileOf = (key: string) => join(dir, key.endsWith('.json') ? key : key + '.json');
  const mediaPath = (key: string) => join(mediaDir, key.startsWith('m') ? key : key);

  return {
    async get(key) {
      try { return await readTextFile(await fileOf(key)); } catch { return null; }
    },
    async set(key, value) {
      try { await writeTextFile(await fileOf(key), value); } catch {}
    },
    async mediaPut(key, blob) {
      await ensureDir();
      const buf = new Uint8Array(await blob.arrayBuffer());
      await writeFile(await mediaPath(key), buf);
    },
    async mediaGet(key, kind) {
      try {
        const u8 = await readFile(await mediaPath(key));
        /* @tauri-apps/plugin-fs در نسخه‌های جدید آرایهٔ عددی برمی‌گرداند */
        const bytes = u8 instanceof Uint8Array ? u8 : new Uint8Array(u8 as number[]);
        /* نوعِ MIME از امضای بایت‌ها — تا blob URL درست رندر شود، نه به‌شکل متنِ خام */
        const type = sniffMime(bytes, kind);
        return new Blob([bytes.buffer as ArrayBuffer], { type });
      } catch { return null; }
    },
    async mediaDel(key) {
      try { await remove(await mediaPath(key)); } catch {}
    },
  };
}

/* استور فعال — در اولین استفاده تشخیص داده می‌شود */
let _store: Store | null = null;
let _initing: Promise<Store> | null = null;

async function resolve(): Promise<Store> {
  if (_store) return _store;
  if (isTauri()) {
    if (!_initing) {
      /* ضامن ضدصفحهٔ خالی: اگر IPC تاوری به هر دلیلی جواب نداد (کندی اولین
         راه‌اندازی، خطای پلاگین، قفل‌شدن پل ارتباطی و…) بعد از ۵ ثانیه با
         استور مرورگر ادامه می‌دهیم — اپ هرگز روی پوستهٔ خالی نمی‌ماند */
      _initing = Promise.race([
        tauriStore(),
        new Promise<Store>((ok) => setTimeout(() => ok(browserStore), 5000)),
      ]).catch(() => browserStore);
    }
    _store = await _initing;
  } else {
    _store = browserStore;
  }
  return _store;
}

/* پراکسی همیشه در دسترس — قبل از آماده‌شدن، صف می‌کند */
export const store: Store = new Proxy({} as Store, {
  get(_, prop: keyof Store) {
    return async (...args: unknown[]) => {
      const s = await resolve();
      return (s[prop] as (...a: unknown[]) => unknown)(...args);
    };
  },
});
