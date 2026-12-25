'use client';
/* ---------- آنبوردینگ: ۵ اسلاید + ترنزیشن وایپِ دایره‌ای (TSX) ----------
   انیمیشن‌ها طبق خواستهٔ کاربر برگشته‌اند (همان تجربهٔ زیپ ۱۶):
   • زنجیرهٔ ورودِ هر اسلاید فقط وقتی اجرا می‌شود که کاربر با کلیک به آن اسلاید رسیده باشد؛
   • حرکت‌های آرامِ لوگو/کارت‌ها بعد از پایانِ ورودِ همان اسلاید شروع می‌شوند؛
   • با prefers-reduced-motion همه‌چیز ایستا می‌شود (نسخهٔ بدون انیمیشن). */
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { S } from '../strings';
import { MOODS, moodOf, rm } from '../lib/lib';
import { Star, H1, Dots, ICal, ILock, IPen } from '../defs';

const ROT = [-3, 2.5, -2];
const N = 5;

/* ---------- اسلاید ۱: خوش‌آمد — وفادار به زبان طراحی اصلی ---------- */
function SlideWelcome({ active, onNext }: { active: boolean; onNext: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const ready = useRef(rm);
  const w = S.ob.slides[0];
  const cards = w.cards.map(([mood, text]) => ({ text, m: moodOf(mood) }));

  useLayoutEffect(() => {
    if (!active || !ref.current) return;
    let qx: ((v: number) => void)[] = [];
    let ql: ((v: number) => void) | null = null;
    const mv = (e: PointerEvent) => {
      const n = e.clientX / innerWidth - .5;
      qx.forEach((q, i) => q(n * (18 + i * 8) * (i === 1 ? -1 : 1)));
      ql && ql(n * -10);
    };
    const ctx = gsap.context(() => {
      const els = gsap.utils.toArray<HTMLElement>('.card', ref.current);
      gsap.set(els, { rotation: (i: number) => ROT[i] });
      if (rm) { gsap.set(ref.current, { autoAlpha: 1 }); return; }
      const idle = () => {
        gsap.to('.logo svg', { rotation: 360, duration: 30, repeat: -1, ease: 'none' });
        els.forEach((c, i) => gsap.to(c, { y: i % 2 ? 8 : -8, rotation: ROT[i] + (i % 2 ? 1.4 : -1.4), duration: 2.4 + i * .5, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
        gsap.to('.rim', { opacity: .45, duration: 2.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
        gsap.fromTo('.shine', { xPercent: 220 }, { xPercent: -120, duration: 1.3, ease: 'power2.inOut', repeat: -1, repeatDelay: 3.4 });
      };
      gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => { ready.current = true; } })
        .to(ref.current, { autoAlpha: 1, duration: .5, ease: 'power2.out' })
        .from('.sheet', { yPercent: 100, duration: 1.3 }, .05)
        .from('.logo', { scale: 0, rotation: -180, duration: 1.5, ease: 'back.out(1.7)' }, .2)
        .fromTo(els, { y: (i: number) => -i * 74 - 150, opacity: 0, scale: .82, rotation: 0 }, { y: 0, opacity: 1, scale: 1, rotation: (i: number) => ROT[i], duration: 1.4, stagger: .13 }, .3)
        .from('.w', { yPercent: 150, duration: 1.1, stagger: .07, ease: 'power4.out' }, .65)
        .from('.sub', { opacity: 0, y: 18, filter: 'blur(8px)', duration: 1 }, .95)
        .from('.dots i', { scale: 0, duration: .6, stagger: .08, ease: 'back.out(3)' }, .95)
        /* fromTo نه from — چون transition:transform روی .cta باعث می‌شود gsap
           مقدارِ فعلی را همان حالتِ شروع بخواند و دکمه برای همیشه در
           scale(.92)/y+36 منجمد شود (کوچک‌تر از مرجعِ app.zip) */
        .fromTo('.cta', { y: 36, opacity: 0, scale: .92 }, { y: 0, opacity: 1, scale: 1, duration: 1.1, ease: 'back.out(1.5)' }, 1.05)
        .add(idle, '>-.2');
      qx = els.map(c => gsap.quickTo(c, 'x', { duration: .9, ease: 'power3.out' }));
      ql = gsap.quickTo('.logo', 'x', { duration: 1.1, ease: 'power3.out' });
    }, ref);
    if (!rm) addEventListener('pointermove', mv);
    return () => { removeEventListener('pointermove', mv); ctx.revert(); };
  }, [active]);

  const click = () => {
    if (!ready.current) return;
    if (!rm) gsap.to('.logo', { rotation: '+=90', duration: .9, ease: 'expo.out' });
    onNext();
  };

  return (
    <div className={'slide s-welcome' + (active ? ' cur' : '')} ref={ref} aria-hidden={!active}>
      <section className="top">
        <div className="logo" aria-hidden="true"><Star /></div>
        <div className="stack" aria-hidden="true">
          {cards.map((c, i) => (
            <div key={i} className={'card c' + (i + 1)} style={{ '--i': i } as React.CSSProperties}>
              <span className="avc" style={{ background: c.m.grad }}><i>{c.m.emoji}</i></span>
              <div className="tx">{c.text}</div>
              <div className="buy"><b>{c.m.label}</b></div>
            </div>
          ))}
        </div>
      </section>
      <section className="sheet">
        <i className="rim" /><Dots n={N} active={0} />
        <H1 lines={w.h1} />
        <p className="sub">{w.sub}</p>
        <button className="cta" type="button" onClick={click}><span className="shine" />{w.cta}</button>
      </section>
    </div>
  );
}

/* ---------- قالب اسلایدهای ۲ تا ۵ ---------- */
function SlideBase({ active, cls, i, h1, sub, cta, children, onNext }: {
  active: boolean; cls: string; i: number; h1: readonly (readonly string[])[]; sub: string; cta: string; children: React.ReactNode; onNext: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!active || !ref.current) return;
    const ctx = gsap.context(() => {
      if (rm) { gsap.set(ref.current, { autoAlpha: 1 }); return; }
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .to(ref.current, { autoAlpha: 1, duration: .5, ease: 'power2.out' })
        .from('.beam', { opacity: 0, scaleY: .5, duration: 1.5, ease: 'power2.out', stagger: .12 }, .1)
        .from('.rlogo', { scale: 0, rotation: -120, duration: 1, ease: 'back.out(1.7)' }, .5)
        .from('.vfx > *', { y: 70, opacity: 0, scale: .86, duration: 1.2, stagger: .12, ease: 'back.out(1.4)' }, .6)
        .from('.w', { yPercent: 150, duration: 1.1, stagger: .07, ease: 'power4.out' }, .85)
        .from('.sub', { opacity: 0, y: 18, filter: 'blur(8px)', duration: 1 }, 1.05)
        .from('.dots i', { scale: 0, duration: .6, stagger: .08, ease: 'back.out(3)' }, 1.05)
        .fromTo('.cta', { y: 36, opacity: 0, scale: .92 }, { y: 0, opacity: 1, scale: 1, duration: 1.1, ease: 'back.out(1.5)' }, 1.15)
        .add(() => {
          if (rm) return;
          gsap.to('.rlogo svg', { rotation: 360, duration: 30, repeat: -1, ease: 'none' });
          gsap.fromTo('.shine', { xPercent: 220 }, { xPercent: -120, duration: 1.3, ease: 'power2.inOut', repeat: -1, repeatDelay: 3.4 });
        });
    }, ref);
    return () => ctx.revert();
  }, [active]);

  return (
    <div className={'slide ' + cls + (active ? ' cur' : '')} ref={ref} aria-hidden={!active}>
      <i className="beam b1" /><i className="beam b2" />
      <section className="top">
        <div className="rlogo" aria-hidden="true"><Star /></div>
        <div className="vfx" aria-hidden="true">{children}</div>
      </section>
      <section className="sheet">
        <i className="rim" />
        <Dots n={N} active={i} />
        <H1 lines={h1} />
        <p className="sub">{sub}</p>
        <button className="cta" type="button" onClick={onNext}><span className="shine" />{cta}</button>
      </section>
    </div>
  );
}

/* ---------- آنبوردینگ: ۵ اسلاید + ترنزیشن وایپِ دایره‌ای ---------- */
export default function Onboarding({ onDone }: { onDone: () => void }) {
  const [idx, setIdx] = useState(0);
  const busy = useRef(false);
  const prev = useRef(0);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const sl = S.ob.slides;


  useLayoutEffect(() => {
    slides.current.forEach((el, i) => { if (el) el.style.visibility = i === 0 ? 'visible' : 'hidden'; });
  }, []);

  const next = () => {
    if (busy.current) return;
    if (idx + 1 >= N) { onDone(); return; }
    busy.current = true;
    setIdx(idx + 1);
  };

  useLayoutEffect(() => {
    if (prev.current === idx) return;
    const from = prev.current;
    prev.current = idx;
    const nxt = slides.current[idx], cur = slides.current[from];
    if (!nxt || !cur) { busy.current = false; return; }
    if (rm) {
      cur.style.visibility = 'hidden'; nxt.style.visibility = 'visible';
      busy.current = false; return;
    }
    const t = gsap.timeline({
      defaults: { ease: 'power3.inOut' },
      onComplete: () => {
        busy.current = false;
        cur.style.visibility = 'hidden';
        gsap.set(nxt, { clearProps: 'clipPath' });
        gsap.set(cur, { clearProps: 'y,opacity' });
      },
    });
    nxt.style.visibility = 'visible';
    t.fromTo(nxt, { clipPath: 'circle(0% at 50% 90%)' }, { clipPath: 'circle(150% at 50% 90%)', duration: 1.1 }, 0)
      .to(cur, { y: -26, opacity: 0, duration: .6, ease: 'power2.in' }, 0);
    return () => { t.kill(); };
  }, [idx]);

  return (
    <div className="ob">
      <div ref={el => { slides.current[0] = el; }}>
        <SlideWelcome active={idx === 0} onNext={next} />
      </div>
      <div ref={el => { slides.current[1] = el; }}>
        <SlideBase active={idx === 1} i={1} cls="s-timeline" h1={sl[1].h1} sub={sl[1].sub} cta={sl[1].cta} onNext={next}>
          <div className="minifeed">
            {sl[1].cards.map(([mood, text], i2) => {
              const m = moodOf(mood);
              return <div key={i2} className={'mini ' + m.cls}>
                <span className="mdot" style={{ background: m.grad }}><i>{m.emoji}</i></span>
                <span className="mtx">{text}</span>
              </div>;
            })}
          </div>
        </SlideBase>
      </div>
      <div ref={el => { slides.current[2] = el; }}>
        <SlideBase active={idx === 2} i={2} cls="s-compose" h1={sl[2].h1} sub={sl[2].sub} cta={sl[2].cta} onNext={next}>
          <div className="mockcomp">
            <div className="mrow">
              {MOODS.map(m => <span key={m.id} className="mdot" style={{ background: m.grad }}><i>{m.emoji}</i></span>)}
            </div>
            <div className="mtext">امروز…</div>
            <div className="mcta"><IPen /><span>امضای امروز</span></div>
          </div>
        </SlideBase>
      </div>
      <div ref={el => { slides.current[3] = el; }}>
        <SlideBase active={idx === 3} i={3} cls="s-otd" h1={sl[3].h1} sub={sl[3].sub} cta={sl[3].cta} onNext={next}>
          <div className="mockcal">
            <div className="mchead"><ICal /><span>آذر</span></div>
            <div className="mcgrid">{Array.from({ length: 30 }, (_, i2) => <i key={i2} className={i2 === 27 ? 'hot' : ''} />)}</div>
            <div className="mctag"><ICal /><span>۱ سال پیش</span></div>
          </div>
        </SlideBase>
      </div>
      <div ref={el => { slides.current[4] = el; }}>
        <SlideBase active={idx === 4} i={4} cls="s-private" h1={sl[4].h1} sub={sl[4].sub} cta={sl[4].cta} onNext={next}>
          <div className="mocklock">
            <span className="lockball"><ILock /></span>
            <span className="orbitstar"><Star /></span>
            <span className="orbitstar o2"><Star /></span>
          </div>
        </SlideBase>
      </div>
      <button className="skip" type="button" onClick={onDone}>{S.ob.skip}</button>
    </div>
  );
}
