'use client';
/* ---------- پخش‌کننده‌های رسانهٔ بی‌امضا (TSX) ----------
   کارت صدا: اورب سیال WebGL + اسلایدر قهوه‌وشیر برای صدا + نوار پیشرفت
   کارت ویدیو: پوستر + دکمهٔ شیشه‌ای پخش + نوار کنترل مینیمال
   بینندهٔ درون‌اپی: عکس با زوم و ویدیو با پخش‌کننده — بدون خروج از اپ */

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { S } from '../strings';
import { fa, MEDIA_LABELS, type MediaItem } from '../lib/lib';
import FluidOrb from './FluidOrb';
import CoffeeMilk from './CoffeeMilk';
import { IClose } from '../defs';

/* ---------- زمان فارسی mm:ss ---------- */
export const fmtTime = (s: number): string => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return fa(m) + ':' + fa(String(sec).padStart(2, '0'));
};

/* رنگ اصلی از گرادیان حس — برای رنگِ اورب */
export const accentOf = (grad?: string): string => {
  const m = grad && grad.match(/#[0-9a-fA-F]{6}/);
  return m ? m[0] : '#1A73F2';
};

/* فقط یک صدا هم‌زمان پخش شود */
const audioReg: { el: HTMLAudioElement | null } = { el: null };

/* ---------- آیکون‌های محلی پخش ---------- */
const IPlay = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" {...p}>
    <path d="M8.2 5.6v12.8a1 1 0 0 0 1.54.84l10-6.4a1 1 0 0 0 0-1.68l-10-6.4A1 1 0 0 0 8.2 5.6Z" />
  </svg>
);
const IPause = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" {...p}>
    <rect x="6.2" y="5" width="4.2" height="14" rx="1.6" />
    <rect x="13.6" y="5" width="4.2" height="14" rx="1.6" />
  </svg>
);
const ISpeaker = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...p}>
    <path d="M11.5 4.8 7 8.4H4.2v7.2H7l4.5 3.6z" />
    <path d="M15.2 9.2a4 4 0 0 1 0 5.6M18 6.8a7.6 7.6 0 0 1 0 10.4" />
  </svg>
);
const ISpeakerOff = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...p}>
    <path d="M11.5 4.8 7 8.4H4.2v7.2H7l4.5 3.6z" />
    <path d="m15.5 9.5 5 5M20.5 9.5l-5 5" />
  </svg>
);
const IExpand = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...p}>
    <path d="M14.5 4H20v5.5M9.5 20H4v-5.5M20 14.5V20h-5.5M4 9.5V4h5.5" />
  </svg>
);

/* ---------- نوار پیشرفت مشترک (راست‌به‌چپ) ----------
   درگ با شنونده‌های پنجره — همان الگوی اسلایدر قهوه‌وشیر که روی همهٔ دستگاه‌ها
   (از جمله وب‌ویوهای قدیمی اندروید) درست کار می‌کند؛ از setPointerCapture
   استفاده نمی‌کنیم چون روی بعضی وب‌ویوها رویدادهای حرکتِ بعدی را می‌بلعد و
   نوار پیشرفت «قفل» به نظر می‌رسد.
   onAbs: پرش مطلق از درگ/کلیک — onRel: پرش نسبی از کیبورد */
function useSeek(opts: {
  dur: number;
  getEl: () => HTMLMediaElement | null;
  onAbs: (t: number) => void;
  onRel?: (d: number) => void;
}) {
  const dragging = useRef(false);

  const seekFrom = (clientX: number, bar: HTMLElement) => {
    const el = opts.getEl();
    const d = opts.dur || (el && Number.isFinite(el.duration) ? el.duration : 0);
    const r = bar.getBoundingClientRect();
    if (!d || !r.width) return;
    const pct = Math.max(0, Math.min(1, (r.right - clientX) / r.width));
    let t = pct * d;
    /* بعضی دستگاه‌ها پرشِ بیرون از بازهٔ seekable را نادیده می‌گیرند */
    try {
      const sk = el?.seekable;
      if (el && sk && sk.length) {
        const lo = sk.start(0), hi = sk.end(sk.length - 1);
        if (hi >= lo) t = Math.max(lo, Math.min(hi, t));
      }
    } catch {}
    opts.onAbs(Math.max(0, Math.min(d, t)));
  };

  const onDown = (e: React.PointerEvent<HTMLElement>) => {
    const bar = e.currentTarget;
    if (dragging.current) return;
    dragging.current = true;
    seekFrom(e.clientX, bar);
    const move = (ev: PointerEvent) => { if (dragging.current) seekFrom(ev.clientX, bar); };
    const end = () => {
      dragging.current = false;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  const onKey = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { opts.onRel?.(-5); e.preventDefault(); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { opts.onRel?.(5); e.preventDefault(); }
  };
  /* کلیدها باید نامِ واقعیِ رویدادِ React باشند — وگرنه {…seek} وصل نمی‌شود */
  return { onPointerDown: onDown, onKeyDown: onKey };
}

/* ============================================================
   کارت صدا — اورب سیال + قهوه‌وشیر + نوار پیشرفت
   ============================================================ */
export function AudioCard({ m, url, accent }: { m: MediaItem; url: string | null; accent: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(m.ms > 0 ? m.ms / 1000 : 0);
  const [vol, setVol] = useState(80);
  const [err, setErr] = useState(false);

  /* پاک‌سازی: هنگام حذف کارت، صدا خاموش شود */
  useEffect(() => {
    const el = audio.current;
    return () => {
      el?.pause();
      if (audioReg.el === el) audioReg.el = null;
    };
  }, []);

  /* صدا روی عنصر اعمال شود */
  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    el.volume = Math.max(0, Math.min(1, vol / 100));
    el.muted = vol === 0;
  }, [vol, url]);

  const toggle = () => {
    const el = audio.current;
    if (!el || !url || err) return;
    if (playing) { el.pause(); return; }
    if (audioReg.el && audioReg.el !== el) audioReg.el.pause();
    audioReg.el = el;
    el.play().catch(() => setErr(true));
  };

  const seek = useSeek({
    dur,
    getEl: () => audio.current,
    onAbs: t => {
      const el = audio.current;
      if (!el) return;
      try { el.currentTime = t; } catch {}
      setCur(t); /* بازخوردِ فوری — دنباله‌کن با انگشت حرکت کند */
    },
    onRel: d => {
      const el = audio.current;
      if (!el) return;
      const t = Math.max(0, Math.min(dur || el.duration || 0, el.currentTime + d));
      try { el.currentTime = t; } catch {}
      setCur(t);
    },
  });

  return (
    <div className="acard">
      <audio
        ref={audio}
        src={url ?? undefined}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setCur(0); if (audioReg.el === audio.current) audioReg.el = null; }}
        onTimeUpdate={e => setCur(e.currentTarget.currentTime)}
        onSeeked={e => setCur(e.currentTarget.currentTime)}
        onLoadedMetadata={e => setDur(e.currentTarget.duration || 0)}
        onError={() => setErr(true)}
      />
      <div className="ac-top">
        <div className={'ac-orb' + (playing ? ' run' : '')}>
          {url ? <FluidOrb size={78} color={accent} paused={!playing} /> : <span className="mload" />}
        </div>
        <div className="ac-info">
          <b className="ac-title">{m.label}</b>
          <span className="ac-sub">
            {MEDIA_LABELS.audio} · {dur > 0 ? fmtTime(dur) : (url ? S.med.loading : S.med.playErr)}
          </span>
        </div>
        <button type="button" className="ac-play" onClick={toggle} disabled={!url}
          aria-label={playing ? S.med.pause : S.med.play}>
          {playing ? <IPause /> : <IPlay />}
        </button>
      </div>
      <div
        className="ac-seek" role="slider" tabIndex={0}
        aria-label={S.med.seek}
        aria-valuemin={0} aria-valuemax={Math.round(dur) || 0} aria-valuenow={Math.round(cur)}
        aria-valuetext={`${fmtTime(cur)} از ${fmtTime(dur)}`}
        {...seek}
      >
        <div className="ac-track">
          <div className="ac-fill" style={{ width: (dur ? (cur / dur) * 100 : 0) + '%' }} />
          <div className="ac-thumb" style={{ right: (dur ? (cur / dur) * 100 : 0) + '%' }} />
        </div>
        <div className="ac-times"><span>{fmtTime(cur)}</span><span>{fmtTime(dur)}</span></div>
      </div>
      <div className="ac-vol">
        <CoffeeMilk
          value={vol} min={0} max={100}
          leftLabel={S.med.volL} rightLabel={S.med.volR}
          onChange={setVol}
          coffeeFill={accent}
          height={34} radius={13}
          ariaLabel={S.med.vol}
        />
      </div>
      {err && <div className="ac-err" role="alert">{S.med.playErr}</div>}
    </div>
  );
}

/* ============================================================
   کارت ویدیو — پوستر + پخش شیشه‌ای + کنترل مینیمال
   ============================================================ */
export function VideoCard({ m, url, onOpen }: {
  m: MediaItem; url: string | null; onOpen: (m: MediaItem, url: string) => void;
}) {
  const vid = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(0);
  const [muted, setMuted] = useState(false);
  const [err, setErr] = useState(false);

  useEffect(() => () => { try { vid.current?.pause(); } catch {} }, []);

  const toggle = () => {
    const el = vid.current;
    if (!el || !url || err) return;
    if (playing) { el.pause(); return; }
    el.play().catch(() => setErr(true));
  };

  const seek = useSeek({
    dur,
    getEl: () => vid.current,
    onAbs: t => {
      const el = vid.current;
      if (!el) return;
      try { el.currentTime = t; } catch {}
      setCur(t);
    },
    onRel: d => {
      const el = vid.current;
      if (!el) return;
      const t = Math.max(0, Math.min(dur || 0, el.currentTime + d));
      try { el.currentTime = t; } catch {}
      setCur(t);
    },
  });

  const pct = dur ? Math.min(100, (cur / dur) * 100) : 0;

  return (
    <div className="vcard">
      <video
        ref={vid}
        src={url ?? undefined}
        preload="metadata"
        playsInline
        muted={muted}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={e => setCur(e.currentTarget.currentTime)}
        onSeeked={e => setCur(e.currentTarget.currentTime)}
        onLoadedMetadata={e => {
          setDur(e.currentTarget.duration || 0);
          /* قاب اول ویدیو برای پوستر رسم شود */
          try { if (e.currentTarget.currentTime === 0) e.currentTarget.currentTime = 0.001; } catch {}
        }}
        onError={() => setErr(true)}
      />
      {!playing && !err && url && (
        <button type="button" className="vc-big" onClick={toggle} aria-label={S.med.play}>
          <i><IPlay /></i>
        </button>
      )}
      {playing && (
        <button type="button" className="vc-surface" onClick={toggle} aria-label={S.med.pause} tabIndex={-1} />
      )}
      {url && !err && (
        <div className="vc-bar">
          <span className="vc-t">{fmtTime(cur)}</span>
          <div
            className="vc-seek" role="slider" tabIndex={0}
            aria-label={S.med.seek}
            aria-valuemin={0} aria-valuemax={Math.round(dur) || 0} aria-valuenow={Math.round(cur)}
            aria-valuetext={`${fmtTime(cur)} از ${fmtTime(dur)}`}
            {...seek}
          >
            <div className="vc-track"><div className="vc-fill" style={{ width: pct + '%' }} /></div>
          </div>
          <span className="vc-t">{fmtTime(dur)}</span>
          <button type="button" className="vc-btn" aria-label={muted ? S.med.unmute : S.med.mute}
            aria-pressed={muted} onClick={() => setMuted(v => !v)}>
            {muted ? <ISpeakerOff /> : <ISpeaker />}
          </button>
          <button type="button" className="vc-btn" aria-label={S.med.openInApp}
            onClick={() => url && onOpen(m, url)}>
            <IExpand />
          </button>
        </div>
      )}
      {err && <div className="vc-err" role="alert">{S.med.playErr}</div>}
    </div>
  );
}

/* ============================================================
   بینندهٔ درون‌اپ — عکس با زوم، ویدیو با پخش‌کننده
   ============================================================ */
export interface ViewerItem { kind: 'photo' | 'video'; label: string; url: string }

export function MediaViewer({ item, onClose }: { item: ViewerItem; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const xBtn = useRef<HTMLButtonElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const [zoom, setZoom] = useState(false);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [vPlaying, setVPlaying] = useState(false);
  const pan = useRef<{ id: number; x: number; y: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (el) gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: .3, ease: 'power2.out' });
    const t = setTimeout(() => xBtn.current?.focus({ preventScroll: true }), 120);
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', k);
    return () => { removeEventListener('keydown', k); clearTimeout(t); };
  }, []);

  const close = () => {
    const el = box.current;
    if (!el) { onClose(); return; }
    gsap.to(el, { opacity: 0, duration: .26, ease: 'power2.in', onComplete: onClose });
  };

  const toggleZoom = (e: React.MouseEvent) => {
    if (img.current) {
      const r = img.current.getBoundingClientRect();
      img.current.style.transformOrigin =
        `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    }
    setZoom(z => { if (z) setOff({ x: 0, y: 0 }); return !z; });
  };

  const clamp = (v: number) => Math.max(-120, Math.min(120, v));
  const onPanDown = (e: React.PointerEvent<HTMLImageElement>) => {
    if (!zoom) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    pan.current = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: off.x, oy: off.y };
  };
  const onPanMove = (e: React.PointerEvent<HTMLImageElement>) => {
    const p = pan.current;
    if (!p || p.id !== e.pointerId) return;
    setOff({ x: clamp(p.ox + (e.clientX - p.x)), y: clamp(p.oy + (e.clientY - p.y)) });
  };
  const onPanUp = () => { pan.current = null; };

  return (
    <div className="mvov" ref={box} role="dialog" aria-modal="true"
      aria-label={item.kind === 'photo' ? S.med.openPhoto : S.med.openVideo}>
      <div className="mv-top">
        <span className="mv-t">{item.label}</span>
        <button type="button" className="mv-x" ref={xBtn} onClick={close} aria-label={S.med.close}>
          <IClose />
        </button>
      </div>
      <div className="mv-body">
        {item.kind === 'photo' ? (
          <img
            ref={img}
            className={'mv-img' + (zoom ? ' mv-zoomed' : '')}
            src={item.url}
            alt={S.med.photoAlt}
            draggable={false}
            style={{
              touchAction: 'none',
              transform: zoom ? `scale(2.2) translate(${off.x}px, ${off.y}px)` : 'scale(1)',
            }}
            onDoubleClick={toggleZoom}
            onPointerDown={onPanDown}
            onPointerMove={onPanMove}
            onPointerUp={onPanUp}
            onPointerCancel={onPanUp}
          />
        ) : (
          <video
            className="mv-vid"
            src={item.url}
            controls
            autoPlay
            playsInline
            onPlay={() => setVPlaying(true)}
            onPause={() => setVPlaying(false)}
            onEnded={() => setVPlaying(false)}
          />
        )}
      </div>
      <div className="mv-cap">
        {item.kind === 'photo' ? S.med.zoomHint : S.med.viewerHint}
      </div>
    </div>
  );
}
