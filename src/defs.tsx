/* ---------- آیکون‌ها و اجزای مشترک (SVG سبکِ خطی) — TypeScript ----------
   همان مسیرهای طراحی اصلی؛ سمبل‌های #p و #hrt در SVG مخفی ریشه (layout) */

import type { ReactNode, CSSProperties } from 'react';

export interface IconProps {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export const Star = ({ className = '' }: { className?: string }) => (
  <svg className={className} viewBox="-24 -24 48 48" fill="currentColor" aria-hidden="true">
    <g>
      <use href="#p" />
      <use href="#p" transform="rotate(90)" />
      <use href="#p" transform="rotate(180)" />
      <use href="#p" transform="rotate(270)" />
      <use href="#p" transform="rotate(45) scale(.72)" />
      <use href="#p" transform="rotate(135) scale(.72)" />
      <use href="#p" transform="rotate(225) scale(.72)" />
      <use href="#p" transform="rotate(315) scale(.72)" />
      <circle r="2.6" />
    </g>
  </svg>
);

const I = ({ children, ...p }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...p}>
    {children}
  </svg>
);

export const IGear = (p: IconProps) => (
  <I {...p}><circle cx="12" cy="12" r="3.1" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.08a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></I>
);
export const ISearch = (p: IconProps) => (<I {...p}><circle cx="11" cy="11" r="7" /><path d="m20.5 20.5-4.2-4.2" /></I>);
export const IPlus = (p: IconProps) => (<I {...p}><path d="M12 5v14M5 12h14" /></I>);
export const ISun = (p: IconProps) => (<I {...p}><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></I>);
export const IMoon = (p: IconProps) => (<I {...p}><path d="M20 13.5A8 8 0 1 1 10.5 4 6.5 6.5 0 0 0 20 13.5Z" /></I>);
export const IPen = (p: IconProps) => (<I {...p}><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z" /></I>);
export const ITrash = (p: IconProps) => (<I {...p}><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6" /></I>);
export const IShare = (p: IconProps) => (<I {...p}><circle cx="18" cy="5" r="2.6" /><circle cx="6" cy="12" r="2.6" /><circle cx="18" cy="19" r="2.6" /><path d="m8.4 10.8 7.2-4.2M8.4 13.2l7.2 4.2" /></I>);
export const IDownload = (p: IconProps) => (<I {...p}><path d="M12 4v10M8 10.5l4 4 4-4M5 19.5h14" /></I>);
export const ICal = (p: IconProps) => (<I {...p}><rect x="3.5" y="5" width="17" height="16" rx="3" /><path d="M8 3v4M16 3v4M3.5 10.5h17" /><circle cx="12" cy="15.5" r="1.6" fill="currentColor" stroke="none" /></I>);
export const ILock = (p: IconProps) => (<I {...p}><rect x="5" y="10.5" width="14" height="10" rx="3" /><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" /></I>);
export const IClose = (p: IconProps) => (<I {...p}><path d="M6 6l12 12M18 6 6 18" /></I>);
export const IMood = (p: IconProps) => (<I {...p}><circle cx="12" cy="12" r="8.5" /><path d="M8.5 14.5s1.2 2 3.5 2 3.5-2 3.5-2" /><circle cx="9" cy="10" r=".9" fill="currentColor" stroke="none" /><circle cx="15" cy="10" r=".9" fill="currentColor" stroke="none" /></I>);
export const IBook = (p: IconProps) => (<I {...p}><path d="M4 5a2 2 0 0 1 2-2h6v18H6a2 2 0 0 1-2-2z" /><path d="M20 5a2 2 0 0 0-2-2h-6v18h6a2 2 0 0 0 2-2z" /></I>);
export const ISpark = (p: IconProps) => (<I {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6 8.2 8.2M15.8 15.8l2.6 2.6M18.4 5.6 15.8 8.2M8.2 15.8l-2.6 2.6" /></I>);
export const IGitHub = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" {...p}>
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  </svg>
);

/* ---------- آیکون‌های پیوست رسانه‌ای ---------- */
export const ICamera = (p: IconProps) => (<I {...p}><path d="M4 8.2h2.7l1.5-2.3a2 2 0 0 1 1.7-.9h4.2a2 2 0 0 1 1.7.9l1.5 2.3H20a1 1 0 0 1 1 1v8.8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.2a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13.4" r="3.3" /></I>);
export const IFilm = (p: IconProps) => (<I {...p}><rect x="2.6" y="6.6" width="12.8" height="10.8" rx="2.4" /><path d="M15.4 10.7 21 7.6v8.8l-5.6-3.1" /></I>);
export const IMic = (p: IconProps) => (<I {...p}><rect x="9" y="2.8" width="6" height="11.2" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.2" /></I>);
export const IImage = (p: IconProps) => (<I {...p}><rect x="3.5" y="4.5" width="17" height="15" rx="3" /><circle cx="9" cy="10" r="1.7" /><path d="m5.2 19 4.9-4.9a1.5 1.5 0 0 1 2.1 0L18.8 19" /></I>);
export const IVideoFile = (p: IconProps) => (<I {...p}><rect x="3.5" y="4.5" width="17" height="15" rx="3" /><path d="M10.3 9.1v5.8l5-2.9z" fill="currentColor" stroke="none" /></I>);
export const IAudioFile = (p: IconProps) => (<I {...p}><path d="M9 18.4V6.1l10-2v12.2" /><circle cx="6.7" cy="18.5" r="2.3" /><circle cx="16.7" cy="16.4" r="2.3" /></I>);
export const IChevL = (p: IconProps) => (<I {...p}><path d="m14.5 6-6 6 6 6" /></I>);
export const IChevR = (p: IconProps) => (<I {...p}><path d="m9.5 6 6 6-6 6" /></I>);

/* تیتر با ریویلِ کلمه‌به‌کلمه — مثل طراحی اصلی */
export const H1 = ({ lines, w = 'w' }: { lines: readonly (readonly string[])[]; w?: string }) => (
  <h1>
    {lines.map((l, i) => (
      <span className="l" key={i}>
        {l.map((x, j) => <span key={j}><span className={w}>{x}</span>{' '}</span>)}
      </span>
    ))}
  </h1>
);

/* نقاط صفحه (داکس) */
export const Dots = ({ cls = '', n = 2, active = 0 }: { cls?: string; n?: number; active?: number }) => (
  <div className={'dots ' + cls} aria-hidden="true">
    {Array.from({ length: n }, (_, i) => <i key={i} style={i === active ? { width: '1.5rem', background: 'currentColor' } : undefined} />)}
  </div>
);
