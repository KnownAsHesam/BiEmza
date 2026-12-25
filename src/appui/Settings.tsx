'use client';
/* ---------- تنظیمات (شیت تمام‌قد) — TSX ---------- */
import { useLayoutEffect, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { S } from '../strings';
import { loadEntries, toTxt, download, shareOrDownload, D, type Settings as SettingsT, type Cal } from '../lib/lib';
import { IClose, ISun, IMoon, ICal, IBook, IDownload, IShare, IGear, ISpark, IGitHub, ILock } from '../defs';
import { getTheme, toggleTheme } from '../theme';

const GH = 'https://github.com/KnownAsHesam';
const REPO = 'https://github.com/KnownAsHesam/BiEmza';

export default function SettingsSheet({ settings, onChange, onClose, onToast }: {
  settings: SettingsT; onChange: (s: SettingsT) => void; onClose: () => void; onToast: (m: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null);
  const [dark, setDark] = useState(true);
  const [count, setCount] = useState(0);

  useEffect(() => {
    setDark(getTheme() === 'dark');
    void loadEntries().then(es => setCount(es.length));
  }, []);

  useLayoutEffect(() => {
    gsap.fromTo(el.current, { opacity: 0 }, { opacity: 1, duration: .35 * D });
    gsap.from(inner.current, { yPercent: 106, duration: .9 * D, ease: 'expo.out' });
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);

  const close = () => {
    gsap.to(inner.current, { yPercent: 106, duration: .5 * D, ease: 'power3.in' });
    gsap.to(el.current, { opacity: 0, duration: .32 * D, onComplete: onClose });
  };

  const onTheme = (ev: React.MouseEvent<HTMLButtonElement>) => {
    const next = toggleTheme(ev);
    setDark(next === 'dark');
  };

  const exportTxt = async () => {
    const es = await loadEntries();
    if (!es.length) { onToast(S.set.noData); return; }
    download('biemza.txt', new Blob([toTxt(es, settings.cal)], { type: 'text/plain;charset=utf-8' }));
    onToast(S.set.txtOk);
  };
  const exportJson = async () => {
    const es = await loadEntries();
    if (!es.length) { onToast(S.set.noData); return; }
    download('biemza.json', new Blob([JSON.stringify({ app: 'BiEmza', exportedAt: Date.now(), entries: es }, null, 2)], { type: 'application/json' }));
    onToast(S.set.jsonOk);
  };
  const shareAll = async () => {
    const es = await loadEntries();
    if (!es.length) { onToast(S.set.noData); return; }
    await shareOrDownload('biemza.txt', new Blob([toTxt(es, settings.cal)], { type: 'text/plain;charset=utf-8' }), 'دفترچهٔ بی‌امضای من');
  };

  const setCal = (cal: Cal) => onChange({ ...settings, cal });

  return (
    <div className="setov" ref={el}>
      <div className="scrim" onClick={close} />
      <div className="setsh" ref={inner} role="dialog" aria-modal="true" aria-label={S.set.title}>
        <button className="xbtn" type="button" onClick={close} aria-label={S.set.close}><IClose /></button>
        <h2>{S.set.title}</h2>

        <section className="sgroup" aria-label={S.set.look}>
          <h3><ISpark /><span>{S.set.look}</span></h3>
          <div className="srow">
            <span className="sico" style={{ background: 'linear-gradient(160deg,#3d3d42,#1b1b1e)' }}>
              {dark ? <IMoon /> : <ISun />}
            </span>
            <div className="sinfo">
              <b>{S.set.theme}</b>
              <small>{dark ? S.set.themeD : S.set.themeL} — {S.set.wipe}</small>
            </div>
            <button className="swbtn" type="button" onClick={onTheme} aria-label={S.nav.switch} aria-pressed={!dark}>
              {dark ? <ISun /> : <IMoon />}
            </button>
          </div>
        </section>

        <section className="sgroup" aria-label={S.set.cal}>
          <h3><ICal /><span>{S.set.cal}</span></h3>
          <div className="srow">
            <span className="sico" style={{ background: 'linear-gradient(160deg,#56b7ff,#2a6fe6)' }}><ICal /></span>
            <div className="sinfo"><b>نوع تقویم</b><small>{S.set.calHint}</small></div>
            <div className="seg" role="radiogroup" aria-label={S.set.cal}>
              <button type="button" role="radio" aria-checked={settings.cal === 'greg'}
                className={settings.cal === 'greg' ? 'on' : ''}
                onClick={() => setCal('greg')}>{S.set.greg}</button>
              <button type="button" role="radio" aria-checked={settings.cal === 'jalali'}
                className={settings.cal === 'jalali' ? 'on' : ''}
                onClick={() => setCal('jalali')}>{S.set.jalali}</button>
            </div>
          </div>
        </section>

        <section className="sgroup" aria-label={S.set.data}>
          <h3><ILock /><span>{S.set.data}</span></h3>
          <p className="sstat">{S.set.stat(count)}</p>
          <button className="sact" type="button" onClick={() => void exportTxt()}>
            <span className="sico" style={{ background: 'linear-gradient(160deg,#6fe3c1,#14a086)' }}><IBook /></span>
            <b>{S.set.txt}</b><span className="sico-go"><IDownload /></span>
          </button>
          <button className="sact" type="button" onClick={() => void exportJson()}>
            <span className="sico" style={{ background: 'linear-gradient(160deg,#c9a7ff,#7b4fe0)' }}><IBook /></span>
            <b>{S.set.json}</b><span className="sico-go"><IDownload /></span>
          </button>
          <button className="sact" type="button" onClick={() => void shareAll()}>
            <span className="sico" style={{ background: 'linear-gradient(160deg,#ff9aa2,#ee5468)' }}><IShare /></span>
            <b>{S.set.share}</b><span className="sico-go"><IShare /></span>
          </button>
        </section>

        <section className="sgroup" aria-label={S.set.about}>
          <h3><IGear /><span>{S.set.about}</span></h3>
          <div className="srow"><div className="sinfo"><b>{S.set.ver}</b><small>{S.tag}</small></div></div>
          <a className="sact" href={REPO} target="_blank" rel="noreferrer noopener">
            <span className="sico" style={{ background: 'linear-gradient(160deg,#3d3d42,#1b1b1e)' }}><IGitHub /></span>
            <b>{S.set.src}</b><span className="sico-go"><IGitHub /></span>
          </a>
          <a className="sact" href={GH} target="_blank" rel="noreferrer noopener">
            <span className="sico" style={{ background: 'linear-gradient(160deg,#ffc04d,#f08a1d)' }}><IGitHub /></span>
            <b>KnownAsHesam</b><span className="sico-go"><IGitHub /></span>
          </a>
          <p className="sfoot">{S.set.author}</p>
        </section>
      </div>
    </div>
  );
}
