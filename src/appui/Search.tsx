'use client';
/* ---------- جست‌وجو (اورلی تمام‌صفحه) — TSX ---------- */
import { useLayoutEffect, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { motion, AnimatePresence } from 'motion/react';
import { S } from '../strings';
import { allMoods, moodOf, searchEntries, ago, fmtDate, rm, D, type Entry, type Cal, type Mood } from '../lib/lib';
import { ISearch, IClose, IPen } from '../defs';

export default function Search({ cal, onClose, onEdit }: {
  cal: Cal; onClose: () => void; onEdit: (e: Entry) => void;
}) {
  const [q, setQ] = useState('');
  const [mood, setMood] = useState<string | null>(null);
  const [moods, setMoods] = useState<Mood[]>([]);
  const [results, setResults] = useState<Entry[]>([]);
  const el = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);

  /* چیپ‌های حس — پیش‌فرض + برچسب‌های سفارشی کاربر */
  useEffect(() => {
    let live = true;
    (async () => { const ms = await allMoods(); if (live) setMoods(ms); })();
    return () => { live = false; };
  }, []);

  /* نتایج زنده — searchEntries حالا async است (لایهٔ fs/localStorage) */
  useEffect(() => {
    let live = true;
    (async () => {
      const r = await searchEntries(q, mood);
      if (live) setResults(r);
    })();
    return () => { live = false; };
  }, [q, mood]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(el.current, { y: 46, opacity: 0, duration: .6 * D, ease: 'expo.out', onComplete: () => input.current && input.current.focus({ preventScroll: true }) });
    }, el);
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    addEventListener('keydown', k);
    return () => { removeEventListener('keydown', k); ctx.revert(); };
  }, []);

  const close = () => gsap.to(el.current, { y: 40, opacity: 0, duration: .35 * D, ease: 'power3.in', onComplete: onClose });

  /* هایلایتِ متنِ پیدا‌شده — بدون innerHTML */
  const mark = (text: string, query: string) => {
    const t = (query || '').trim();
    if (!t) return text;
    const i = text.indexOf(t);
    if (i < 0) return text;
    return <>{text.slice(0, i)}<mark>{t}</mark>{text.slice(i + t.length)}</>;
  };

  return (
    <div className="sr" ref={el} role="search" aria-label={S.srch.title}>
      <div className="srbar">
        <span className="srico" aria-hidden="true"><ISearch /></span>
        <input ref={input} value={q} placeholder={S.srch.ph} aria-label={S.srch.title}
          onChange={e => setQ(e.target.value)} autoFocus />
        <button className="xbtn" type="button" onClick={close} aria-label={S.srch.back}><IClose /></button>
      </div>

      <div className="srchips">
        <button className={'mchip mall' + (!mood ? ' on' : '')} type="button" onClick={() => setMood(null)}>{S.srch.all}</button>
        {moods.map(m => (
          <button key={m.id} className={'mchip' + (mood === m.id ? ' on' : '')} type="button" style={{ '--g': m.grad } as React.CSSProperties}
            aria-pressed={mood === m.id} onClick={() => setMood(mood === m.id ? null : m.id)}>
            <i>{m.emoji}</i><span>{m.label}</span>
          </button>
        ))}
      </div>

      <p className="srcount" role="status">{S.srch.res(results.length)}</p>

      <div className="srres">
        {results.length === 0 && <p className="empty">{S.srch.none}</p>}
        <AnimatePresence initial={false}>
          {results.map(e => {
            const m = moodOf(e.mood);
            const label = Date.now() - e.createdAt < 7 * 864e5 ? ago(e.createdAt) : fmtDate(e.createdAt, cal);
            return (
              <motion.button key={e.id} type="button" className={'post ' + m.cls}
                onClick={() => onEdit(e)}
                initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: .95 }} transition={{ duration: .22 }}>
                <p>{mark(e.text, q)}</p>
                <span className="ago"><i aria-hidden="true">{m.emoji}</i>{label}</span>
                <span className="goedit" aria-hidden="true"><IPen /></span>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
