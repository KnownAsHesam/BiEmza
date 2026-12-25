'use client';
/* ---------- پوستهٔ سایت: هدر شناور + فوتر — پورت Site.jsx به App Router ---------- */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { Star, IGitHub, ISun, IMoon } from '../defs';
import { getTheme, toggleTheme } from '../theme';
import { useReveal } from './reveal';

export const GH = 'https://github.com/KnownAsHesam';
export const REPO = 'https://github.com/KnownAsHesam/BiEmza';

const NAV: [string, string][] = [
  ['/', 'خانه'],
  ['/features/', 'امکانات'],
  ['/shots/', 'تصاویر'],
  ['/about/', 'درباره'],
  ['/contact/', 'تماس'],
];

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(true);
  useReveal();

  useEffect(() => { setDark(getTheme() === 'dark'); }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  const onTheme = (ev: React.MouseEvent<HTMLButtonElement>) => setDark(toggleTheme(ev) === 'dark');

  return (
    <>
      <a className="skip-link" href="#main">پرش به محتوای اصلی</a>
      <header className="site-top">
        <Link className="brand" href="/" aria-label="BiEmza — صفحهٔ اصلی">
          <Star className="star" />
          <span className="brand-name">BiEmza</span>
        </Link>
        <nav className="nav" aria-label="ناوبری سایت">
          {NAV.map(([to, label]) => (
            <Link key={to} href={to}
              className={(pathname === to || (to !== '/' && pathname.startsWith(to)) ? 'on' : '') + (to === '/about/' || to === '/contact/' ? ' nav-extra' : '')}>{label}</Link>
          ))}
          <Link href="/download/" className={'btn btn-accent navdl' + (pathname.startsWith('/download/') ? ' on' : '')}>دریافت</Link>
        </nav>
        <div className="top-tools">
          <button className="icon-btn" type="button" onClick={onTheme} aria-label="تغییر تم روشن و تاریک" aria-pressed={!dark} title="تغییر تم">
            {dark ? <ISun /> : <IMoon />}
          </button>
          <a className="icon-btn gh" href={REPO} target="_blank" rel="noreferrer noopener" aria-label="سورس در گیت‌هاب" title="گیت‌هاب"><IGitHub /></a>
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.main id="main" key={pathname}
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          transition={{ duration: .32, ease: 'easeOut' }}>
          {children}
        </motion.main>
      </AnimatePresence>

      <footer className="foot">
        <div className="foot-in">
          <div className="f-brand"><Star className="star" /><span>بی‌امضا</span></div>
          <nav className="f-nav" aria-label="ناوبری فوتر">
            <Link href="/privacy-policy/">حریم خصوصی</Link>
            <Link href="/terms/">شرایط استفاده</Link>
            <Link href="/about/">درباره</Link>
            <Link href="/contact/">تماس</Link>
            <a href={REPO} target="_blank" rel="noreferrer noopener">گیت‌هاب</a>
          </nav>
          <p className="f-note">© ۱۴۰۵ بی‌امضا — ساخته‌شده با <span aria-hidden="true">♥</span> توسط <a href={GH} target="_blank" rel="noreferrer noopener">KnownAsHesam</a></p>
        </div>
      </footer>
    </>
  );
}
