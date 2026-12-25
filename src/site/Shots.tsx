'use client';
/* ---------- گالری همهٔ تصاویر اپ — پورت Shots.jsx ---------- */
import { useReveal } from './reveal';

const B = process.env.NEXT_PUBLIC_BASE || '/';
const APP_SHOTS: [string, string][] = [
  ['01-onboarding-welcome.png', 'اسلاید خوش‌آمد — کارت‌ها و تیترِ کلمه‌به‌کلمه'],
  ['02-onboarding-timeline.png', 'معرفی تایم‌لاین'],
  ['03-onboarding-compose.png', 'معرفی نوشتن خاطره'],
  ['04-onboarding-onthisday.png', 'روزهایی مثل امروز'],
  ['05-onboarding-private.png', 'خصوصی‌بودن — فقط مال خودت'],
  ['06-timeline-dark.png', 'تایم‌لاین در تم تاریک'],
  ['07-timeline-light.png', 'تایم‌لاین در تم روشن'],
  ['08-timeline-empty.png', 'تایم‌لاینِ خالی'],
  ['09-composer.png', 'سازندهٔ خاطره و انتخاب حس'],
  ['10-search.png', 'جست‌وجو با هایلایت'],
  ['11-settings-dark.png', 'تنظیمات — تم تاریک'],
  ['12-settings-light.png', 'تنظیمات — تم روشن'],
  ['13-theme-wipe.png', 'انیمیشن وایپ هنگام تغییر تم'],
];
const SITE_SHOTS: [string, string][] = [
  ['site-home.png', 'لندینگ — موبایل'],
  ['site-home-desktop.png', 'لندینگ — دسکتاپ'],
  ['site-features.png', 'صفحهٔ امکانات'],
  ['site-shots.png', 'گالری تصاویر'],
  ['site-download.png', 'صفحهٔ دریافت'],
  ['site-about.png', 'دربارهٔ بی‌امضا'],
  ['site-contact.png', 'تماس'],
  ['site-privacy.png', 'حریم خصوصی'],
  ['site-terms.png', 'شرایط استفاده'],
  ['site-404.png', 'صفحهٔ ۴۰۴'],
];

/* دوتا عکسِ رفرنس — مودبوردِ پشتِ زبانِ طراحیِ بی‌امضا */
const MOODBOARD: [string, string][] = [
  ['refs/inspiration-timeline.jpg', 'مودبوردِ تایم‌لاین — ریلِ عمودیِ رنگی و کارت‌های روز؛ همین ایده شد ستونِ فقراتِ «زندگی‌ات، ورق به ورق».'],
  ['refs/inspiration-stickers.jpg', 'مودبوردِ گالری — استیکرهای بازیگوش دورِ قابِ گوشی؛ حسِ شاد و خودمونی که توی استیکرهای صفحهٔ اصلی نشستیم.'],
];

const Card = ({ src, cap }: { src: string; cap: string }) => (
  <a className="shotcard rv" href={src} target="_blank" rel="noreferrer noopener" tabIndex={0}>
    <span className="sc-img"><img src={src} alt={cap} loading="lazy" draggable={false} /></span>
    <span className="sc-cap">{cap}</span>
  </a>
);

export default function Shots() {
  useReveal();
  return (
    <section className="section wrap page" aria-labelledby="t">
      <div className="ghost-wrap rv"><span className="ghost-head" aria-hidden="true">تصاویر</span>
        <h2 id="t" className="over-ghost">از داخلِ اپ و سایت</h2>
      </div>
      <p className="sub center rv">همهٔ صفحه‌ها؛ بدون فشرده‌سازیِ اضافی، با فونت کروسان.</p>

      <h3 className="sg-t rv">اپلیکیشن</h3>
      <div className="shots-grid">
        {APP_SHOTS.map(([f, c]) => <Card key={f} src={B + 'img/shots/' + f} cap={c} />)}
      </div>

      <h3 className="sg-t rv">سایت</h3>
      <div className="shots-grid wide">
        {SITE_SHOTS.map(([f, c]) => <Card key={f} src={B + 'img/shots/' + f} cap={c} />)}
      </div>

      <h3 className="sg-t rv">الهام‌های طراحی</h3>
      <p className="sub rv">قبل از اینکه یک خط کد بنویسیم، این دوتا عکس بُردِ مود شده بودن؛ نگاه‌شان کنید — ردّشون توی کلِ اپ پیداست.</p>
      <div className="mood-grid">
        {MOODBOARD.map(([f, c]) => (
          <a className="mood-card rv" key={f} href={B + 'img/' + f} target="_blank" rel="noreferrer noopener" tabIndex={0}>
            <span className="mood-img"><img src={B + 'img/' + f} alt={c} loading="lazy" draggable={false} /></span>
            <span className="mood-cap">{c}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
