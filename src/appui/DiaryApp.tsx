'use client';
/* ---------- پوستهٔ اپ: قابِ گوشی ۴۰۲×۸۷۴ + مدیریت صفحه‌ها (TSX) ---------- */
import { useLayoutEffect, useRef, useState, useEffect } from 'react';
import { loadSettings, saveSettings, loadEntries, loadCustomMoods, setCustomMoodsCache, defaultSettings, type Entry, type Settings } from '../lib/lib';
import Onboarding from './Onboarding';
import Timeline from './Timeline';
import Composer from './Composer';
import Search from './Search';
import SettingsSheet from './Settings';

export default function DiaryApp() {
  const root = useRef<HTMLDivElement>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [overlay, setOverlay] = useState<'composer' | 'search' | 'settings' | null>(null);
  const [editing, setEditing] = useState<Entry | null>(null);
  const toastEl = useRef<HTMLDivElement>(null);

  /* لود اولیه از حافظهٔ دستگاه (در تاوری: فایل‌های fs — async)
     برچسب‌های سفارشی هم همان اول کش می‌شوند تا کارت‌ها رنگِ درستِ حس را بگیرند */
  useEffect(() => {
    if ((window as unknown as { __bmS?: (n: string) => void }).__bmS) {
      (window as unknown as { __bmS: (n: string) => void }).__bmS('3'); /* ری‌اکت سوار شد */
    }
    let live = true;
    (async () => {
      const [s, es, ms] = await Promise.all([loadSettings(), loadEntries(), loadCustomMoods()]);
      if (live) { setCustomMoodsCache(ms); setSettings(s); setEntries(es); }
    })();
    /* ضامن ضدصفحهٔ خالی: اگر لودِ حافظه به هر دلیل معطل بماند، بعد از ۶ ثانیه
       با تنظیمات پیش‌فرض رندر می‌کنیم — صفحه هرگز سیاه نمی‌ماند
       (اگر لود بعداً کامل شد، همان مقدارِ واقعی جایگزین می‌شود) */
    const watchdog = setTimeout(() => { if (live) setSettings((p) => p ?? defaultSettings()); }, 6000);
    return () => { live = false; clearTimeout(watchdog); };
  }, []);

  /* قاب گوشی — مثل طراحی اصلی با ضریب --u
     موبایل: تا پایانِ آنبوردینگ، ۱rem = دقیقاً min(W/402, H/852) «پیکسلِ واقعی»
     است — یعنی چیدمانِ آنبوردینگ مستقیم در واحدِ قابِ عمومیِ ۴۰۲×۸۷۴ باز می‌شود
     (همان قاب مرجعِ app.zip) و عرضِ هر گوشی عمومی را پر می‌کند. بدون transform
     و بدون کفِ مقیاس؛ پس فروپاشیِ «نصف‌صفحه» در استارتِ سردِ وب‌ویو (که در
     نسخه‌های قبلی همه‌چیز را کوچک می‌کرد) از اساس حذف شده است. بعد از
     آنبوردینگ، مثل قبل ۱rem = ۱px می‌شود (بقیهٔ اپ دست‌نخورده).
     کالیبراسیونِ textZoom: عنصرِ پروبِ ۱۰۰rem را می‌سنجیم؛ نسبتِ پیکسلِ واقعی
     به مقدارِ فعلیِ --u همان ضریبِ بزرگ‌نماییِ فونتِ وب‌ویو است — با تقسیم بر
     آن، اندازه‌ها مستقل از تنظیمِ فونتِ سیستمِ گوشی می‌شوند. دسکتاپ: قابِ
     ۴۰۲×۸۷۴ با همان فرمولِ قبل. */
  const obActive = !!settings && !settings.onboarded;
  useLayoutEffect(() => {
    const R = document.documentElement.style;
    const probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:fixed;top:0;left:0;width:100rem;height:0;visibility:hidden;pointer-events:none;overflow:hidden';
    document.documentElement.appendChild(probe);
    const apply = (target: number) => {
      if (!target) { R.removeProperty('--u'); return; }
      const prev = parseFloat(R.getPropertyValue('--u')) || 1;
      const k = Math.max(.05, probe.getBoundingClientRect().width / 100 / prev);
      R.setProperty('--u', String(Math.max(.2, target / k)));
    };
    const fit = () => {
      const w = innerWidth, h = innerHeight;
      if (w > 480) {
        const u = Math.min(1.1, (w - 40) / 402, (h - 40) / 874);
        R.setProperty('--w', 402 * u + 'px'); R.setProperty('--h', 874 * u + 'px');
        apply(u);
      } else {
        R.setProperty('--w', '100%'); R.setProperty('--h', '100%');
        apply(obActive ? Math.min(w / 402, h / 852) : 0);
      }
    };
    document.documentElement.classList.add('app');
    document.body.classList.add('in-app');
    fit();
    addEventListener('resize', fit);
    addEventListener('orientationchange', fit);
    window.visualViewport?.addEventListener('resize', fit);
    /* استارتِ سردِ وب‌ویو ممکن است دیر ابعادِ واقعی را بدهد — چند اندازه‌گیریِ
       تضمینی در ثانیهٔ اول + ضامنِ ۳۰۰ms تا ۶ ثانیه (روی گوشی‌های کندِ استارتِ
       طولانی، هیچ اندازه‌گیریِ کهنه‌ای باقی نمی‌ماند) */
    const t1 = setTimeout(fit, 120), t2 = setTimeout(fit, 400), t3 = setTimeout(fit, 1000);
    const iv = setInterval(fit, 300), stop = setTimeout(() => clearInterval(iv), 6000);
    if (document.fonts?.ready) document.fonts.ready.then(() => fit()).catch(() => {});
    return () => {
      removeEventListener('resize', fit);
      removeEventListener('orientationchange', fit);
      window.visualViewport?.removeEventListener('resize', fit);
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3);
      clearInterval(iv); clearTimeout(stop);
      probe.remove();
      document.documentElement.classList.remove('app');
      document.body.classList.remove('in-app');
      R.removeProperty('--u'); R.removeProperty('--w'); R.removeProperty('--h');
    };
  }, [obActive]);

  const toast = (m: string) => {
    const t = toastEl.current;
    if (!t) return;
    t.textContent = m;
    /* توست با یک انیمیشن CSS یک‌بارمصرف — بدون gsap و بدون تایمر تکراری */
    t.classList.remove('run');
    void t.offsetWidth; /* ری‌استارتِ انیمیشن */
    t.classList.add('run');
  };

  const refresh = async () => setEntries(await loadEntries());
  const closeAll = () => { setOverlay(null); setEditing(null); };

  const openCompose = (entry: Entry | null) => { setEditing(entry); setOverlay('composer'); };
  const openSettings = () => setOverlay('settings');
  const openSearch = () => setOverlay('search');

  const finishOb = async () => {
    if (!settings) return;
    const s = { ...settings, onboarded: true };
    await saveSettings(s);
    setSettings(s);
  };

  /* پاسخگوی خطا — مرحلهٔ ۴: محتوای واقعی (آنبوردینگ/تایم‌لاین) رندر شد
     (هوک‌ها باید قبل از early-return بیایند — قانون هوک‌های ری‌اکت) */
  useEffect(() => {
    if (settings && (window as unknown as { __bmS?: (n: string) => void }).__bmS) {
      (window as unknown as { __bmS: (n: string) => void }).__bmS('4');
    }
  }, [settings]);

  /* تا آماده‌شدن حافظه، هیچ‌چیز رندر نکن (فلاش محتوای غلط نداشته باشیم) */
  if (!settings) return <main className="screen" ref={root} />;

  return (
    <main className="screen" ref={root}>
      {!settings.onboarded
        ? <Onboarding onDone={finishOb} />
        : <Timeline
            entries={entries}
            cal={settings.cal}
            onCompose={() => openCompose(null)}
            onEdit={openCompose}
            onSearch={openSearch}
            onSettings={openSettings}
            onToast={toast}
            refresh={refresh}
          />}
      {overlay === 'composer' &&
        <Composer editing={editing} cal={settings.cal} onClose={closeAll} onSaved={() => { void refresh(); closeAll(); }} onToast={toast} />}
      {overlay === 'search' &&
        <Search cal={settings.cal} onClose={closeAll} onEdit={openCompose} />}
      {overlay === 'settings' &&
        <SettingsSheet settings={settings} onChange={async s => { await saveSettings(s); setSettings(s); }} onClose={() => setOverlay(null)} onToast={toast} />}
      <div className="toast" ref={toastEl} role="status" aria-live="polite" />
    </main>
  );
}
