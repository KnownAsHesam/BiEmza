'use client';
/* ---------- صفحهٔ اصلی لندینگ — پورت Home.jsx به App Router ---------- */
import { useEffect, useLayoutEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import anime from 'animejs';
import { CardOrbitMobile } from '@fxshelf/card-orbit';
import '@fxshelf/card-orbit/styles.css';
import { Star, IDownload, ISearch, ILock, IBook, IMood, IShare, ISpark, IGitHub } from '../defs';
import { GH, REPO } from './SiteShell';
import { rm } from '../lib/lib';
import { useReveal } from './reveal';

/* مسیر پایه — در static export با basePath درست کار می‌کند */
const B = process.env.NEXT_PUBLIC_BASE || '/';

/* صحنهٔ سه‌بعدی Spline — فایل صحنه روی همان دامنه‌ی ماست (بدون CDN خارجی؛
   برای ایران و حالت آفلاین) و runtime از پکیج npm به‌صورت chunk جدا لود می‌شود */
const SPLINE_SCENE = B + 'spline/scene.splinecode';

/* runtime رسمی Spline از پکیج npm — سلف‌هاست، بدون jsdelivr */
function loadSplineRuntime() {
  return import('@splinetool/runtime').then(m => {
    if (!m.Application) throw new Error('runtime');
    return { Application: m.Application };
  });
}

/* هیرو: فقط ربات — وسط، خیلی بزرگ، پایین محوِ بلوری */
function Hero3D() {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (rm) return;
    /* ستارهٔ جایگزین همیشه زیر صحنهٔ اسپلاین نفس می‌کشد */
    const ctx = gsap.context(() => {
      gsap.to('.sh-star', { rotation: 360, duration: 36, repeat: -1, ease: 'none' });
      gsap.to('.sh-star', { scale: 1.06, duration: 2.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    }, wrap);

    let disposed = false;
    /* eslint-disable @typescript-eslint/no-explicit-any */
    let app: any = null;
    let ok = false;
    const io = new IntersectionObserver(([x]) => {
      if (!x.isIntersecting || disposed) return;
      io.disconnect();
      const timer = setTimeout(() => { if (!ok && wrap.current) wrap.current.classList.add('no-spline'); }, 6000);
      /* runtime از پکیج npm (chunk جدا) — صحنه از همان دامنه‌ی خودمان */
      loadSplineRuntime()
        .then((spline: any) => {
          if (!wrap.current) return null;
          const canvas = wrap.current.querySelector('canvas');
          if (!canvas) return null;
          app = new spline.Application(canvas);
          return app.load(SPLINE_SCENE);
        })
        .then(() => {
          if (!wrap.current) return;
          ok = true; clearTimeout(timer);
          wrap.current.classList.add('spline-on');
        })
        .catch(() => { clearTimeout(timer); if (wrap.current) wrap.current.classList.add('no-spline'); });
    }, { threshold: .05 });
    if (wrap.current) io.observe(wrap.current);

    return () => {
      disposed = true; io.disconnect(); ctx.revert();
      try { app && app.dispose && app.dispose(); } catch {}
    };
  }, []);

  return (
    <div className="hero3d" ref={wrap} aria-hidden="true">
      <div className="sh-fb">
        <Star className="sh-star" />
      </div>
      <canvas className="sh-canvas" />
    </div>
  );
}

/* ---------- داستانِ بی‌امضا — روایتِ خودمونی، ورق به ورق ---------- */
const STORY = [
  {
    icon: '🌙', g: 'linear-gradient(160deg,#c9a7ff,#7b4fe0)',
    chip: 'یکی از شب‌های پاییز',
    title: 'یه شب، فقط یه جمله می‌خواستم بنویسم',
    text: 'همه‌چیز از یه شبِ معمولی شروع شد. خواستم یه خاطره بنویسم، ولی انگشت‌هام روی کیبورد یخ زد؛ انگار داشتیم واسه بقیه می‌نوشتم، نه واسه خودم. توییتر بود، استوری بود، چشمِ بقیه بود... خسته شدم.',
  },
  {
    icon: '✍️', g: 'linear-gradient(160deg,#ff9aa2,#ee5468)',
    chip: 'همون شب، حدودِ ساعتِ ۲ بامداد',
    title: 'اولین خاطره، توی یه فایلِ متنیِ ساده',
    text: 'یه فایلِ TXT باز کردم و فقط نوشتم: «امروز خیلی خوش گذشت.» همین! ولی حسش با هیچ پست و لایکی فرق داشت؛ آروم بود، بدونِ قضاوت، مالِ خودِ خودم بود.',
  },
  {
    icon: '🎨', g: 'linear-gradient(160deg,#ffc04d,#f08a1d)',
    chip: 'چند هفته بعد',
    title: 'فهمیدم هر حس، یه رنگِ خودشو داره',
    text: 'خاطره‌ها فقط متن نیستن؛ حس دارن. روزِ آفتابی یه جور زرد می‌شه، روزِ عاشقانه صورتی، روزِ دلتنگِ بارونی هم ابری و آبی. پس گذاشتیم هر خاطره با رنگِ حسِ همون روز امضا بشه.',
  },
  {
    icon: '🔒', g: 'linear-gradient(160deg,#6fe3c1,#14a086)',
    chip: 'یه بهارِ دیگه',
    title: 'تصمیمِ بزرگ: هیچ‌چیز جایی نمی‌ره',
    text: 'نه به سرور، نه به حساب کاربری، نه به آمار و ردیاب. یه قانونِ ساده گذاشتیم: خاطره‌ها فقط روی دستگاهِ خودت ذخیره می‌شن؛ حتی بدونِ اینترنت اپ باز می‌شه و کار می‌کنه. هیچ‌کس نمی‌تونه بخونه‌شون — حتی ما.',
  },
  {
    icon: '📤', g: 'linear-gradient(160deg,#56b7ff,#2a6fe6)',
    chip: 'این روزها',
    title: 'دفترچه‌ت همیشه مالِ خودته',
    text: 'هر وقت خواستی، کل دفترچه یا تک‌خاطره رو بگیر و ببر؛ TXT یا JSON، یا با اشتراکِ سیستم بفرست. سورسِ بی‌امضا هم روی گیت‌هاب بازه؛ هرکی دوست داره می‌تونه بگرده دنبال چرخ‌دنده و ردیاب — خبری نیست.',
  },
  {
    icon: '✨', g: 'linear-gradient(160deg,#ff7ab8,#e4147c)',
    chip: 'و حالا...',
    title: 'نوبتِ توئه',
    text: 'بی‌امضا آماده‌ست و منتظرِ هیچ‌کس هم نمی‌مونه. فقط یه کار مونده: همین امشب، اولین جمله‌ات رو بنویس. یه روزی، وقتی برگشتی عقب، از خودت تشکر می‌کنی که شروع کردی.',
  },
];

/* ---------- سوال‌های واقعیِ تکراری — از تجربهٔ کاربرانِ اپ‌های خاطره ---------- */
const FAQ: [string, string][] = [
  ['خاطره‌هام دقیقاً کجا ذخیره می‌شن؟ شما هم می‌تونید بخونیدشون؟',
   'نه، اصلاً. همه‌چیز فقط روی دستگاهِ خودت ذخیره می‌شه؛ نه سروری در کاره، نه حساب کاربری، نه دیتابیسی که یه جا بشینه و چرخ بزنه. حتی ما هم راهی برای خوندنِ خاطره‌هات نداریم — چون اصلاً چیزی به ما نمی‌رسه.'],
  ['اگه گوشیم رو عوض کنم یا گم بشه، خاطره‌ها چی می‌شه؟',
   'صادقانه بگیم: چون همه‌چیز آفلاینه، اگه خروجی نگرفته باشی و دستگاه از دستت بره، خاطره‌ها برنمی‌گردن. پس هر چند وقت یه‌بار از داخل اپ خروجیِ TXT یا JSON بگیر و یه جای امن نگهش دار. عوض کردنِ گوشی هم همینه؛ با خروجی، همه‌چیز با خودت میاد.'],
  ['برای استفاده باید اینترنت داشته باشم؟ حساب کاربری چی؟',
   'هیچ‌کدوم. بی‌امضا از لحظهٔ باز شدن تا نوشتن، جست‌وجو و خروجی گرفتن، کاملاً آفلاین کار می‌کنه. نه ثبت‌نام، نه ایمیل، نه شماره‌ی گوشی. فقط بازش کن و بنویس.'],
  ['چطور بی‌امضا رو روی گوشیم نصب کنم؟',
   'اندروید: فایلِ APK رو از صفحه‌ی Releases مخزن گیت‌هاب بگیر و نصب کن — فقط یک‌بار اجازه‌ی «نصب از منابع ناشناس» لازمه؛ سه نسخه داره که نسخه‌ی universal روی هر گوشی و تبلتی نصب می‌شه. آیفون و آیپد: فایل IPA (بدون امضا) هم در همون Releases هست؛ چون اپل امضای شخصی می‌خواد، با Apple ID خودت و ابزاری مثل Sideloadly یا AltStore سایدلودش کن — راهنمای قدم‌به‌قدم کنار فایله.'],
  ['اگه اپ رو پاک کنم، خاطره‌ها می‌مونن؟',
   'متأسفانه نه — پاک کردنِ اپ یعنی پاک شدنِ خاطره‌های روی دستگاه. قبل از حذفِ اپ یا ریستِ گوشی حتماً خروجی بگیر. این قانونِ همه‌ی اپ‌های آفلاینه و ترجیح می‌دیم واقعیت رو همین‌جا بگیم، نه تهِ یه صفحه‌ی راهنما.'],
  ['واقعاً رایگانه؟ یه جایی پولی می‌شه؟',
   'رایگانه و همین‌طوری می‌مونه. نه اشتراک داره، نه خریدِ داخل‌برنامه‌ای، نه تبلیغ. سورسش هم با مجوز MIT روی گیت‌هاب بازه؛ یعنی حتی اگه یه روز ما نبودیم، کد مالِ همه‌ست و هرکی می‌تونه راهش رو ادامه بده.'],
  ['چطور به یه اپِ ناشناس اعتماد کنم؟',
   'سوالِ منصفانه‌ایه — خودمون هم واسه هر اپی می‌پرسیم. برای همین سورسِ بی‌امضا بازه: می‌تونی کد رو بخونی یا بدی یکی که بلده بخونه. بگرد دنبال ردیاب، تبلیغ و ارسالِ داده؛ پیدا نمی‌کنی، چون وجود نداره.'],
  ['روی چندتا دستگاه می‌تونم هم‌زمان استفاده کنم؟ سینک داره؟',
   'سینکِ ابری نداریم و این عمدیه؛ سینک یعنی خاطره‌هات روی یه سرورِ بیرونی می‌شینه. اگه لازم شد دستگاهِ دیگه‌ای هم داشته باشیش، خروجی بگیر و اون‌جا بازش کن. یه ذره دستِ خودته، ولی امنه — و واسه خاطره، به نظرم ارزششو داره.'],
];

const FEATS: ['lock' | 'book' | 'mood' | 'spark' | 'search' | 'share', string, string][] = [
  ['lock', 'کاملاً آفلاین', 'خاطره‌ها فقط روی دستگاه خودت ذخیره می‌شوند؛ نه سروری در کار است، نه حسابی، نه چشمِ دیگری. حتی بدون اینترنت هم کار می‌کند.'],
  ['book', 'تایم‌لاینِ شخصی', 'خاطره‌ها مثل فیدِ توییتر پشت‌سرهم می‌آیند؛ با تاریخِ خودت، با رنگِ حسِ روز، با جست‌وجوی سریع.'],
  ['mood', 'شش حسِ رنگی', 'آفتابی، عاشقانه، پرانرژی، ابری، دلتنگ، خواب‌آلود — هر خاطره با گرادیانِ حسِش رنگ می‌شود.'],
  ['spark', 'روزهایی مثل امروز', 'بی‌امضا خاطره‌هایِ همین روزِ سال‌های قبل را یادت می‌اندازد و دوباره زنده‌شان می‌کند.'],
  ['search', 'جست‌وجوی سریع', 'با یک کلمه یا یک حس، بین همهٔ خاطره‌ها پیدا کن؛ هایلایت می‌شود، آمادهٔ خواندن.'],
  ['share', 'خروجی و اشتراک', 'کل دفترچه یا تک‌خاطره را به TXT و JSON بگیر یا مستقیم با اشتراک‌گذاریِ سیستم بفرست.'],
];

function FeatRow({ icon, title, text, i }: { icon: React.ReactNode; title: string; text: string; i: number }) {
  return (
    <article className={'feat-row rv' + (i % 2 ? ' alt' : '')} style={{ transitionDelay: (i * 70) + 'ms' }}>
      <span className="fr-ico" aria-hidden="true">{icon}</span>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </article>
  );
}

export default function Home() {
  useReveal();
  useLayoutEffect(() => {
    if (rm) return;
    /* پالسِ آرام آیکون‌های امکانات با anime.js */
    anime({
      targets: '.fr-ico svg', translateY: [-3, 3],
      duration: 2300, direction: 'alternate', loop: true,
      easing: 'easeInOutSine', delay: anime.stagger(140),
    });
    /* انیمیشن ورودِ هیرو — فقط صحنهٔ ربات */
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .from('.hero3d', { opacity: 0, scale: .93, duration: 1.25 }, .05)
        .from('.hero-fade', { opacity: 0, duration: 1 }, .5)
        .from('.gst', { scale: 0, rotation: -16, duration: .75, stagger: .09, ease: 'back.out(2.2)' }, .55);
    });
    return () => ctx.revert();
  }, []);

  const orbitImgs = [
    B + 'img/shots/06-timeline-dark.png',
    B + 'img/shots/09-composer.png',
    B + 'img/shots/10-search.png',
    B + 'img/shots/11-settings-dark.png',
    B + 'img/shots/01-onboarding-welcome.png',
  ];
  /* متن‌های جایگزین کارت‌ها برای خواننده‌های صفحه */
  const orbitAlts = [
    'تایم‌لاین خاطره‌ها در تم تاریک',
    'سازندهٔ خاطره با انتخاب حسِ روز',
    'جست‌وجوی خاطره‌ها',
    'تنظیمات اپ در تم تاریک',
    'صفحهٔ خوش‌آمد اپ',
  ];

  return (
    <>
      {/* ---------- هیرو: فقط ربات، وسط، بزرگ، پایینِ بلوری ---------- */}
      <section className="hero wrap" aria-label="معرفی بی‌امضا">
        <h1 className="sr-only">بی‌امضا — دفتر خاطراتِ شخصی و آفلاینِ تو برای اندروید و آیفون</h1>
        <div className="hero-stage">
          <Hero3D />
          <div className="hero-fade" aria-hidden="true" />
        </div>
      </section>

      {/* ---------- شورکیس: مدارِ کارت‌ها ---------- */}
      <section className="section wrap" aria-labelledby="show-title">
        <div className="ghost-wrap rv"><span className="ghost-head" aria-hidden="true">تایم‌لاین</span>
          <h2 id="show-title" className="over-ghost">زندگی‌ات، ورق به ورق</h2>
        </div>
        <p className="sub center rv">خاطره‌ها مثل فید توییتر پشت‌سرهم می‌آیند؛ با رنگ حس، با تاریخِ خودت. اسکرول کن و به دیروزِ چند سال بعد برگرد.</p>
        <div className="orbitwrap rv">
          {/* نکته: hideOnDesktop={false} صریح داده شده تا کارت‌ها روی دسکتاپ هم دیده شوند —
              نسخه‌ی ۰.۱.۸ پکیج به‌طور پیش‌فرض خودش را روی نمایشگرهای بزرگ مخفی می‌کند
              و بخش تایم‌لاین خالی می‌ماند (باگ #۸). دیزاین قبلی سایت کارت‌ها را
              روی همه‌ی اندازه‌ها نشان می‌داد و همین‌طور باید بماند. */}
          <CardOrbitMobile images={orbitImgs} alts={orbitAlts} hideOnDesktop={false} />
        </div>
        <div className="center rv"><Link className="btn btn-ghost" href="/shots/">همه‌ی تصاویر</Link></div>
      </section>

      {/* ---------- داستانِ بی‌امضا — روایتِ ورق‌به‌ورق ---------- */}
      <section className="section wrap" aria-labelledby="story-title">
        <div className="ghost-wrap rv"><span className="ghost-head" aria-hidden="true">داستان</span>
          <h2 id="story-title" className="over-ghost">یه ایده، از یه دلنوشته</h2>
        </div>
        <p className="sub center rv">قصهٔ خودمونه؛ از یه شبِ بی‌خوابی تا اپی که الان مالِ توئه. راحت بنشین، از اول برات می‌گم.</p>

        <div className="story rv">
          <span className="story-end story-top" aria-hidden="true">🌙</span>
          <ol className="story-list">
            {STORY.map((s, i) => (
              <li key={i} className="story-item">
                <span className="story-node" style={{ background: s.g }} aria-hidden="true">{s.icon}</span>
                <span className="story-chip">{s.chip}</span>
                <article className="story-card">
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              </li>
            ))}
          </ol>
          <span className="story-end story-bottom" aria-hidden="true"><Star /></span>
        </div>
      </section>

      {/* ---------- امکانات ---------- */}
      <section className="section wrap" aria-labelledby="feat-title">
        <div className="ghost-wrap rv"><span className="ghost-head" aria-hidden="true">امکانات</span>
          <h2 id="feat-title" className="over-ghost">همه‌چیزِ لازم، هیچ‌چیزِ اضافه</h2>
        </div>
        <p className="sub center rv">هر ردیف یک قابلیت؛ بدون شبکه، بدون حساب کاربری، بدون ردیاب.</p>
        <div className="feat-rows">
          {FEATS.map(([k, t, p], i) => (
            <FeatRow key={k} i={i} title={t} text={p} icon={
              k === 'lock' ? <ILock /> : k === 'book' ? <IBook /> : k === 'mood' ? <IMood /> :
                k === 'spark' ? <ISpark /> : k === 'search' ? <ISearch /> : <IShare />
            } />
          ))}
        </div>
      </section>

      {/* ---------- گالری با استیکرهای رنگی ---------- */}
      <section className="section wrap" aria-labelledby="gal-title">
        <div className="ghost-wrap rv"><span className="ghost-head" aria-hidden="true">تصاویر</span>
          <h2 id="gal-title" className="over-ghost">از داخلِ اپ</h2>
        </div>
        <div className="trio-wrap rv">
          <span className="gst gst-1" aria-hidden="true"><i>⚡</i> کاملاً آفلاین</span>
          <span className="gst gst-2" aria-hidden="true"><i>🌈</i> حسِ روزت، رنگِ روزت</span>
          <span className="gst gst-3" aria-hidden="true"><i>🚫</i> بدونِ تبلیغ و ردیاب</span>
          <span className="gst gst-4" aria-hidden="true"><i>📤</i> خروجی TXT و JSON</span>
          <div className="trio">
            <figure className="phone"><img src={B + 'img/shots/06-timeline-dark.png'} width="402" height="874" alt="تایم‌لاین خاطره‌ها در تم تاریک" loading="lazy" draggable={false} /></figure>
            <figure className="phone ph-mid"><img src={B + 'img/shots/09-composer.png'} width="402" height="874" alt="سازندهٔ خاطره با انتخاب حسِ روز" loading="lazy" draggable={false} /></figure>
            <figure className="phone"><img src={B + 'img/shots/10-search.png'} width="402" height="874" alt="جست‌وجوی خاطره‌ها" loading="lazy" draggable={false} /></figure>
          </div>
        </div>
        <div className="center rv"><Link className="btn btn-ghost" href="/shots/">همه‌ی تصاویر</Link></div>
      </section>

      {/* ---------- سوال‌های تکراری ---------- */}
      <section className="section wrap" aria-labelledby="faq-title">
        <div className="ghost-wrap rv"><span className="ghost-head" aria-hidden="true">سوالات</span>
          <h2 id="faq-title" className="over-ghost">چیزایی که ممکنه بپرسی</h2>
        </div>
        <p className="sub center rv">صادقانه جواب دادیم؛ حتی جاهایی که جوابش قشنگ نبود.</p>
        <div className="faq-list">
          {FAQ.map(([q, a], i) => (
            <details key={i} className="faq rv" style={{ transitionDelay: (i * 40) + 'ms' }}>
              <summary>
                <span className="faq-ico" aria-hidden="true">+</span>
                <span>{q}</span>
              </summary>
              <div className="faq-a"><p>{a}</p></div>
            </details>
          ))}
        </div>
      </section>

      {/* ---------- گیت‌هاب — پنجرهٔ ترمینال، فرقِ کامل با بنِ دانلود ---------- */}
      <section className="section wrap" aria-labelledby="gh-title">
        <div className="ghband rv">
          <div className="gh-text">
            <h2 id="gh-title">متن‌باز و رایگان</h2>
            <p>کل سورس بی‌امضا — اپ و سایت، با یک کدِ React — روی گیت‌هاب در دسترس است؛ با مجوز MIT. کدش را بخوان، بگرد دنبال ردیاب؛ پیدا نمی‌کنی.</p>
            <div className="btn-row">
              <a className="btn btn-accent" href={REPO} target="_blank" rel="noreferrer noopener"><IGitHub /> مشاهدهٔ سورس</a>
              <a className="btn btn-ghost" href={GH} target="_blank" rel="noreferrer noopener">پروفایل KnownAsHesam</a>
            </div>
          </div>
          <div className="gh-term" aria-hidden="true" dir="ltr">
            <div className="gh-term-bar"><i /><i /><i /><span>MIT — License</span></div>
            <div className="gh-term-body">
              <p><span className="tp">$</span> <span className="gh-cmd">git clone github.com/KnownAsHesam/BiEmza</span></p>
              <p><span className="ok">✓</span> 0 tracker · 0 ads · 0 server</p>
              <p><span className="ok">✓</span> 100% offline — free forever</p>
              <p><span className="ok">✓</span> MIT license</p>
              <p><span className="tp">$</span> <span className="caret" /></p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- دکمهٔ دانلود پایانی ---------- */}
      <section className="section wrap last-cta" aria-labelledby="dl-title">
        <div className="dlband rv">
          <Star className="dl-star" />
          <h2 id="dl-title">همین حالا دفترچه‌ات را باز کن</h2>
          <p>رایگان، بدون تبلیغ، بدون ثبت‌نام — اپِ بومی برای <strong>اندروید</strong> و <strong>آیفون و آیپد</strong>؛ کاملاً آفلاین.</p>
          <Link className="btn btn-accent btn-big" href="/download/"><IDownload /> دریافت بی‌امضا</Link>
        </div>
      </section>
    </>
  );
}
