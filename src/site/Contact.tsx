'use client';
/* ---------- تماس — پورت Contact.jsx ---------- */
import { IGitHub, ISpark } from '../defs';
import { GH, REPO } from './SiteShell';
import { useReveal } from './reveal';

export default function Contact() {
  useReveal();
  return (
    <section className="section wrap page" aria-labelledby="t">
      <div className="ghost-wrap rv"><span className="ghost-head" aria-hidden="true">تماس</span>
        <h2 id="t" className="over-ghost">درد و دل</h2>
      </div>
      <p className="sub center rv">بی‌امضا تیم پشتیبانی ندارد؛ ولی سورسِ باز و سازنده‌اش در دسترس‌اند.</p>

      <div className="dl-cards">
        <a className="dl-card rv" href={REPO + '/issues'} target="_blank" rel="noreferrer noopener">
          <header><span className="dl-os" aria-hidden="true">🐛</span><h3>گزارش باگ و پیشنهاد</h3></header>
          <p>هر ایرادی دیدی یا ایده‌ای داشتی، در بخش Issues مخزن بنویس؛ سریع‌ترین راه رسیدن به سازنده.</p>
          <span className="btn btn-accent"><IGitHub /> Issues گیت‌هاب</span>
        </a>
        <a className="dl-card rv" style={{ transitionDelay: '90ms' }} href={GH} target="_blank" rel="noreferrer noopener">
          <header><span className="dl-os" aria-hidden="true">👤</span><h3>سازنده: KnownAsHesam</h3></header>
          <p>پروفایل گیت‌هاب سازنده و بقیهٔ پروژه‌ها.</p>
          <span className="btn btn-ghost"><IGitHub /> KnownAsHesam</span>
        </a>
      </div>

      <div className="ghband rv" style={{ marginTop: '2.2rem' }}>
        <div className="gh-text">
          <span className="gh-ico" aria-hidden="true"><ISpark /></span>
          <h2>چرا ایمیل و فرمِ تماس نداریم؟</h2>
          <p>چون هیچ داده‌ای از تو نگه نمی‌داریم — حتی آدرسِ ایمیلت را. هر حرفی هم که داشتی، سریع‌ترین راه رسیدن به سازنده همین Issues مخزن است.</p>
          <div className="btn-row">
            <a className="btn btn-accent" href={REPO + '/issues'} target="_blank" rel="noreferrer noopener"><IGitHub /> رفتن به Issues</a>
            <a className="btn btn-ghost" href={GH} target="_blank" rel="noreferrer noopener">KnownAsHesam</a>
          </div>
        </div>
        <div className="gh-visual" aria-hidden="true"><ISpark /></div>
      </div>
    </section>
  );
}
