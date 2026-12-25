'use client';
/* ---------- صفحهٔ امکانات — پورت Features.jsx به App Router ---------- */
import { ILock, IBook, IMood, ISpark, ISearch, IShare, IDownload, ISun, type IconProps } from '../defs';
import { useReveal } from './reveal';

const ROWS: [((p: IconProps) => React.ReactElement), string, string][] = [
  [ILock, 'کاملاً آفلاین', 'هیچ سروری در کار نیست؛ خاطره‌ها در حافظهٔ دستگاه خودت ذخیره می‌شوند. حتی بدون اینترنت، اپ باز می‌شود و کار می‌کند.'],
  [IBook, 'تایم‌لاینِ شخصی', 'خاطره‌ها جدیدترین‌اول مثل فید توییتر چیده می‌شوند؛ کارت‌های رنگی با گرادیانِ حس، تاریخ فارسی و زمانِ نسبی.'],
  [IMood, 'شش حسِ رنگی', 'آفتابی ☀️، عاشقانه ❤️، پرانرژی 🤩، ابری 🌧، دلتنگ 🫂 و خواب‌آلود 😴 — هر خاطره با رنگِ روزش امضا می‌شود.'],
  [ISpark, 'روزهایی مثل امروز', 'بخشِ «امروز در گذشتهٔ تو» خاطره‌های همین روزِ ماه در سال‌های قبل را نشان می‌دهد؛ یادآوریِ آرام، نه اعلانِ مزاحم.'],
  [ISearch, 'جست‌وجوی سریع', 'با یک کلمه در متنِ همهٔ خاطره‌ها بگرد یا با یک حس فیلتر کن؛ نتیجه‌ها هایلایت می‌شوند و با یک لمس برای ویرایش باز می‌شوند.'],
  [IShare, 'خروجی و اشتراک', 'کل دفترچه یا تک‌خاطره را به TXT و JSON بگیر یا مستقیم از اشتراک‌گذاریِ خودِ سیستم (تلگرام، واتساپ، ایمیل…) بفرست.'],
  [ISun, 'تم روشن و تاریک', 'با انیمیشنِ «وایپ» عوض کن؛ صرفه‌جویی در چشمِ شب و زیبایی در هر دو حالت.'],
  [IDownload, 'اپ بومی اندروید، آیفون و آیپد', 'با Tauri 2 ساخته شده — اندروید با APK مستقیم، آیفون و آیپد با IPA و امضای شخصیِ خودت. مثل هر اپ واقعی نصب می‌شود، تمام‌صفحه باز می‌شود و کاملاً آفلاین کار می‌کند — نه PWA است، نه به مرورگر وابسته.'],
];

export default function Features() {
  useReveal();
  return (
    <section className="section wrap page" aria-labelledby="t">
      <div className="ghost-wrap rv"><span className="ghost-head" aria-hidden="true">امکانات</span>
        <h2 id="t" className="over-ghost">همه‌چیزِ لازم، هیچ‌چیزِ اضافه</h2>
      </div>
      <p className="sub center rv">هشت قابلیتِ دقیق — بدون شبکه، بدون حساب کاربری، بدون ردیاب.</p>
      <div className="feat-rows">
        {ROWS.map(([I, t, p], i) => (
          <article key={t} className={'feat-row rv' + (i % 2 ? ' alt' : '')} style={{ transitionDelay: (i * 60) + 'ms' }}>
            <span className="fr-ico" aria-hidden="true"><I /></span>
            <div><h3>{t}</h3><p>{p}</p></div>
          </article>
        ))}
      </div>
    </section>
  );
}
