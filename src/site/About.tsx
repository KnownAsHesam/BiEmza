'use client';
/* ---------- دربارهٔ بی‌امزا — پورت About.jsx ---------- */
import Link from 'next/link';
import { IGitHub, IBook, Star } from '../defs';
import { GH, REPO } from './SiteShell';
import { useReveal } from './reveal';

export default function About() {
  useReveal();
  return (
    <section className="section wrap page" aria-labelledby="t">
      <div className="ghost-wrap rv"><span className="ghost-head" aria-hidden="true">درباره</span>
        <h2 id="t" className="over-ghost">چرا بی‌امضا؟</h2>
      </div>
      <div className="prose rv">
        <p>
          بی‌امضا یعنی همان چیزی که از اسمش معلوم است: جایی که هر روز چند خط برای خودت می‌نویسی و حسِ
          روزت را با یک رنگ امضا می‌کنی. نه لایکی در کار است، نه فالووری، نه نظرخواهی — فقط خودت و
          لحظه‌های کوچکت: <strong>«زندگیت، در لحظه‌های کوچیک»</strong>.
        </p>
        <p>
          این‌جا همه‌چیز عمداً بی‌سروصداست. نه ثبت‌نامی هست، نه حساب کاربری، نه سروری که خاطره‌هات را
          نگه دارد — همه‌چیز فقط روی دستگاهِ خودت ذخیره می‌شود؛ حتی بدونِ اینترنت اپ باز می‌شود و کار می‌کند.
          هیچ‌کس نمی‌تواند بخواندشان — حتی ما.
        </p>
        <p>
          اسمش هم از همان‌جا آمد: خاطره‌ای که جایی برای امضا ندارد و چیزی برای نشان‌دادن به کسی ندارد.
          یک دفترچهٔ شخصی، برای روزهایی که می‌خواهی بنویسی — نه برای «پست کردن».
        </p>
      </div>

      <div className="ghband rv">
        <div className="gh-text">
          <span className="gh-ico" aria-hidden="true"><IBook /></span>
          <h2>سورسِ باز و رایگان</h2>
          <p>مجوز MIT؛ خواندن، تغییر و بازنشر آزاد است. اگر دوست داری، کد را بخوان و مطمئن شو که هیچ ردیابی در کار نیست.</p>
          <div className="btn-row">
            <a className="btn btn-accent" href={REPO} target="_blank" rel="noreferrer noopener"><IGitHub /> مخزن بی‌امضا</a>
            <a className="btn btn-ghost" href={GH} target="_blank" rel="noreferrer noopener">KnownAsHesam</a>
          </div>
        </div>
        <div className="gh-visual" aria-hidden="true"><Star /></div>
      </div>

      <p className="center rv" style={{ marginTop: '1.6rem' }}>
        <Link className="btn btn-ghost" href="/shots/">دیدن تصاویر اپ</Link>
      </p>
    </section>
  );
}
