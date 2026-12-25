'use client';
/* ---------- تایم‌لاین (TSX) — کارت بالا، فید، امروز در گذشته، فیلتر حس، پیل ----------
   فیلتر حس حالا «پنجرهٔ کارتی» است (با اسکرول داخلی) و برچسب‌های سفارشی را هم نشان می‌دهد
   رسانه‌ها داخل خود اپ باز می‌شوند: عکس با بینندهٔ زوم، ویدیو/ویس با پخش‌کنندهٔ اختصاصی */
import { useLayoutEffect, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import anime from 'animejs';
import { AnimatePresence, motion } from 'motion/react';
import { S } from '../strings';
import { MOODS, moodOf, onThisDay, fa, rm, ago, fmtDate, heavy, mediaURL, removeEntry, shareOne, loadCustomMoods, setCustomMoodsCache, type Entry, type Cal, type MediaItem, type Mood } from '../lib/lib';
import { Star, IGear, ISearch, IPlus, ICal, IMood, ISun, IMoon, IBook, IPen, ITrash, IShare, IClose } from '../defs';
import { getTheme, toggleTheme } from '../theme';
import { AudioCard, VideoCard, MediaViewer, accentOf, type ViewerItem } from './MediaPlayer';

export default function Timeline({ entries, cal, onCompose, onEdit, onSearch, onSettings, onToast, refresh }: {
  entries: Entry[]; cal: Cal;
  onCompose: () => void; onEdit: (e: Entry) => void; onSearch: () => void; onSettings: () => void;
  onToast: (m: string) => void; refresh: () => void;
}) {
  const feed = useRef<HTMLDivElement>(null);
  const otd = onThisDay(entries);
  const [moodRow, setMoodRow] = useState(false);
  const [mood, setMood] = useState<string | null>(null);
  const [dark, setDark] = useState(true);
  const [customMoods, setCustomMoods] = useState<Mood[]>([]);
  const [viewer, setViewer] = useState<ViewerItem | null>(null);
  const list = mood ? entries.filter(e => e.mood === mood) : entries;

  /* تم اولیه — بعد از مونت (SSR امن) */
  useEffect(() => { setDark(getTheme() === 'dark'); }, []);

  /* برچسب‌های سفارشی کاربر — با هر ذخیرهٔ خاطره و با باز شدن پنجره تازه می‌شود
     تا استیکرهایی که همین الان ساخته شده‌اند بلافاصله دیده شوند */
  useEffect(() => {
    let live = true;
    (async () => {
      const l = await loadCustomMoods();
      if (live) { setCustomMoods(l); setCustomMoodsCache(l); }
    })();
    return () => { live = false; };
  }, [entries.length, moodRow]);

  /* انیمیشن ورود صفحه */
  useLayoutEffect(() => {
    if (rm) return;
    anime({ targets: '.tlogo', rotate: '1turn', duration: 26000, loop: true, easing: 'linear' });
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .from('.tcard', { y: -26, opacity: 0, duration: .9 }, 0)
        .from('.otd', { y: 30, opacity: 0, duration: .8 }, .1);
    }, feed);
    return () => ctx.revert();
  }, []);

  const scrollToOtd = () => {
    const el = feed.current?.querySelector('.otd');
    if (el) el.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' });
    else onToast(S.tl.otdEmptyToast);
  };

  const onTheme = (ev: React.MouseEvent<HTMLButtonElement>) => {
    const next = toggleTheme(ev);
    setDark(next === 'dark');
  };

  const del = async (id: string) => { await removeEntry(id); refresh(); onToast(S.tl.deleted); };

  return (
    <div className="tl">
      {/* ---- ناوبری بالا: یک کارت — تنظیمات | لوگو | سوییچر ---- */}
      <nav className="tcard" aria-label={S.name}>
        <button className="tbtn" type="button" onClick={onSettings} aria-label={S.nav.settings} title={S.nav.settings}><IGear /></button>
        <div className="tlogo" aria-hidden="true"><Star /></div>
        <button className="tbtn" type="button" onClick={onTheme} aria-label={S.nav.switch} title={S.nav.switch} aria-pressed={!dark}>
          {dark ? <ISun /> : <IMoon />}
        </button>
      </nav>

      <div className="feed" ref={feed}>
        {otd.length > 0 && (
          <section className="otd" aria-labelledby="otd-t">
            <h2 id="otd-t"><ICal /><span>{S.tl.otdTitle}</span></h2>
            {otd.map(e => <MiniOtd key={e.id} e={e} cal={cal} onEdit={onEdit} />)}
          </section>
        )}

        {list.length === 0 && entries.length > 0 && <p className="empty">{S.tl.noneWithMood}</p>}
        {entries.length === 0 ? (
          <div className="empty-hero" aria-live="polite">
            <div className="eh-star" aria-hidden="true"><Star /></div>
            <p className="eh-t">{S.tl.empty}</p>
            <p className="eh-h">{S.tl.emptyHint}</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {list.map((e, i) => (
              <Entry key={e.id} e={e} i={i} cal={cal}
                onEdit={() => onEdit(e)}
                onDelete={() => void del(e.id)}
                onShare={() => { void shareOne(e, cal).then(() => onToast(S.tl.shareReady)); }}
                onOpenMedia={(m, url) => setViewer({ kind: m.kind === 'video' ? 'video' : 'photo', label: m.label, url })} />
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* ---- پنجرهٔ کارتیِ فیلتر حس (برچسب‌ها) — بالای داک، با اسکرول داخلی ---- */}
      <AnimatePresence initial={false}>
        {moodRow && (
          <motion.div className="moodwin" role="group" aria-label={S.nav.mood}
            initial={{ y: 26, opacity: 0, scale: .96 }} animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 26, opacity: 0, scale: .96 }}
            transition={{ duration: .32, ease: [.22, 1, .36, 1] }}>
            <div className="mw-head">
              <span className="mw-t"><IMood />{S.tl.moodWin}</span>
              <button className="mw-x" type="button" aria-label={S.comp.close} title={S.comp.close}
                onClick={() => setMoodRow(false)}><IClose /></button>
            </div>
            <div className="mw-grid">
              <button className={'mchip mall' + (!mood ? ' on' : '')} type="button"
                aria-pressed={!mood} onClick={() => setMood(null)}>{S.tl.all}</button>
              {[...MOODS, ...customMoods].map(m => (
                <button key={m.id} className={'mchip' + (mood === m.id ? ' on' : '')} type="button"
                  style={{ '--g': m.grad } as React.CSSProperties}
                  aria-pressed={mood === m.id}
                  onClick={() => setMood(mood === m.id ? null : m.id)}>
                  <i>{m.emoji}</i><span>{m.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---- ناوبری پایین: پیل + دکمهٔ سیاه وسط ---- */}
      <nav className="dock2" aria-label={S.nav.timeline}>
        <div className="pill">
          <button className="dbtn cur" type="button" aria-label={S.nav.timeline} title={S.nav.timeline} aria-current="page"><IBook /></button>
          <button className="dbtn" type="button" onClick={onSearch} aria-label={S.nav.search} title={S.nav.search}><ISearch /></button>
          <span className="dslot" aria-hidden="true" />
          <button className="dbtn" type="button" onClick={scrollToOtd} aria-label={S.nav.otd} title={S.nav.otd}><ICal /></button>
          <button className={'dbtn' + (moodRow ? ' cur' : '')} type="button" onClick={() => setMoodRow(v => !v)} aria-label={S.nav.mood} title={S.nav.mood} aria-pressed={moodRow}><IMood /></button>
        </div>
        <button className="fab" type="button" onClick={onCompose} aria-label={S.nav.compose} title={S.nav.compose}><IPlus /></button>
      </nav>

      {/* ---- بینندهٔ رسانهٔ درون‌اپ (عکس/ویدیو) ---- */}
      {viewer && <MediaViewer item={viewer} onClose={() => setViewer(null)} />}
    </div>
  );
}

/* ---------- کارت خاطره ----------
   پست‌های رسانه‌دار یک «بسته» هستند: کارتِ پخش (ویس/ویدیو) بالای کارتِ متن
   می‌آید — جدا و مستقل، نه داخلِ کارت (خواستهٔ کاربر: مثل پستِ متن + آهنگ) */
function Entry({ e, i, cal, onEdit, onDelete, onShare, onOpenMedia }: {
  e: Entry; i: number; cal: Cal; onEdit: () => void; onDelete: () => void; onShare: () => void;
  onOpenMedia: (m: MediaItem, url: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const [ask, setAsk] = useState(false);
  const m = moodOf(e.mood);
  const label = Date.now() - e.createdAt < 7 * 864e5 ? ago(e.createdAt) : fmtDate(e.createdAt, cal);

  useLayoutEffect(() => {
    if (rm || !el.current) return;
    gsap.from(el.current, { y: 64, opacity: 0, scale: .94, duration: 1, delay: Math.min(i * .07, .49), ease: 'expo.out' });
  }, []);

  const tryDel = () => {
    if (ask) onDelete();
    else { setAsk(true); setTimeout(() => setAsk(false), 2600); }
  };

  const media = e.media && e.media.length > 0 ? e.media : null;
  const players = media ? media.filter(x => x.kind !== 'photo') : [];
  const photos = media ? media.filter(x => x.kind === 'photo') : [];

  return (
    <motion.div ref={el} className="ewrap"
      exit={{ opacity: 0, scale: .9, y: -18 }} transition={{ duration: .28, ease: 'easeOut' }}>
      {players.length > 0 &&
        <MediaCards media={players} accent={accentOf(m.grad)} onOpen={onOpenMedia} />}
      <article className={'post ' + m.cls}>
        <p>{e.text}</p>
        {photos.length > 0 &&
          <PhotoStrip photos={photos} onOpen={(mm, url) => onOpenMedia({ ...mm, kind: 'photo' }, url)} />}
        {heavy(e.text) && <div className="care">{S.care}</div>}
        <div className="meta">
          <span className="ago"><i aria-hidden="true">{m.emoji}</i>{label}</span>
          <div className="acts">
            <button type="button" onClick={onEdit} aria-label="ویرایش خاطره" title="ویرایش"><IPen /></button>
            <button type="button" onClick={onShare} aria-label={S.tl.shareOne} title={S.tl.shareOne}><IShare /></button>
            <button type="button" className={'del' + (ask ? ' ask' : '')} onClick={tryDel} aria-label="حذف خاطره" title="حذف">
              {ask ? <span className="ask-t">{S.tl.deleteAsk}</span> : <ITrash />}
            </button>
          </div>
        </div>
      </article>
    </motion.div>
  );
}

/* ---------- کارت‌های پخش (ویس/ویدیو) — بالای کارت پست ---------- */
function MediaCards({ media, accent, onOpen }: {
  media: MediaItem[]; accent: string; onOpen: (m: MediaItem, url: string) => void;
}) {
  const [urls, setUrls] = useState<Record<string, string | null>>({});
  useEffect(() => {
    let live = true;
    media.forEach(m => {
      void mediaURL(m.id, m.kind).then(u => { if (live && u) setUrls(cur => ({ ...cur, [m.id]: u })); });
    });
    return () => { live = false; };
  }, [media]);
  return (
    <div className="medialist m-above">
      {media.map(m => m.kind === 'video'
        ? <VideoCard key={m.id} m={m} url={urls[m.id] ?? null} onOpen={onOpen} />
        : <AudioCard key={m.id} m={m} url={urls[m.id] ?? null} accent={accent} />)}
    </div>
  );
}

/* ---------- بندانگشتیِ عکس‌ها — داخلِ کارت متن، کلیک = بینندهٔ درون‌اپ ---------- */
function PhotoStrip({ photos, onOpen }: {
  photos: MediaItem[]; onOpen: (m: MediaItem, url: string) => void;
}) {
  const [urls, setUrls] = useState<Record<string, string | null>>({});
  useEffect(() => {
    let live = true;
    photos.forEach(m => {
      void mediaURL(m.id, 'photo').then(u => { if (live && u) setUrls(cur => ({ ...cur, [m.id]: u })); });
    });
    return () => { live = false; };
  }, [photos]);
  return (
    <div className="medialist">
      <div className="mgrid">
        {photos.slice(0, 3).map(m => (
          <button key={m.id} type="button" className="mthumb" aria-label={S.med.openPhoto}
            onClick={() => { const u = urls[m.id]; if (u) onOpen(m, u); }}>
            {urls[m.id] ? <img src={urls[m.id] as string} alt={S.med.photoAlt} /> : <span className="mload" />}
          </button>
        ))}
        {photos.length > 3 && <span className="mmore">+{fa(photos.length - 3)}</span>}
      </div>
    </div>
  );
}
function MiniOtd({ e, cal, onEdit }: { e: Entry; cal: Cal; onEdit: (e: Entry) => void }) {
  const m = moodOf(e.mood);
  const d = new Date(e.createdAt);
  const yrs = new Date().getFullYear() - d.getFullYear();
  return (
    <button className={'otd-card ' + m.cls} type="button" onClick={() => onEdit(e)}>
      <span className="mdot" style={{ background: m.grad }}><i>{m.emoji}</i></span>
      <span className="otd-x">{e.text}</span>
      <span className="otd-y">{fa(yrs)} سال پیش</span>
    </button>
  );
}
