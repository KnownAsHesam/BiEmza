'use client';
/* ---------- صفحهٔ دریافت — پورت Download.jsx به App Router ---------- */
import Link from 'next/link';
import { IDownload, Star } from '../defs';
import { REPO } from './SiteShell';
import { useReveal } from './reveal';

/* بی‌امضا اپِ بومی است (Tauri 2) — برای اندروید و آیفون؛ نه PWA */
const ANDROID = [
  <>فایل APK را از <a href={REPO + '/releases'} target="_blank" rel="noreferrer noopener">صفحه‌ی Releases گیت‌هاب</a> دانلود کن — برای هر پردازنده نسخهٔ جداگانه هست: <bdi dir="ltr">arm64-v8a</bdi> برای گوشی‌های مدرن، <bdi dir="ltr">armeabi-v7a</bdi> برای دستگاه‌های قدیمی‌تر، و <bdi dir="ltr">universal</bdi> که روی هر دستگاهی نصب می‌شود</>,
  'فایل را باز کن و اجازه‌ی «نصب از منابع ناشناس» را بده — فقط همین یک‌بار',
  'بی‌امضا مثل یک اپ واقعی نصب می‌شود؛ تمام‌صفحه، کاملاً آفلاین، بدون هیچ مجوز اضافه — روی گوشی و تبلت، با اسم BiEmza زیر آیکون',
];
const IOS = [
  <>فایل IPA (بدون امضا، برای <bdi dir="ltr">iPhone</bdi> و <bdi dir="ltr">iPad</bdi>) را از <a href={REPO + '/releases'} target="_blank" rel="noreferrer noopener">صفحه‌ی Releases گیت‌هاب</a> دانلود کن</>,
  'چون اپل برای نصب، امضای شخصی می‌خواهد، با Apple ID خودت سایدلودش کن: با Sideloadly یا AltStore (رایگان؛ گواهی ۷ روزه تمدید می‌شود) یا حساب توسعه‌دهنده‌ی اپل',
  'راهنمای قدم‌به‌قدم در INSTALL-GUIDE.txt کنار فایل در همان Releases است — اسم اپ زیر آیکون: BiEmza',
];

export default function Download() {
  useReveal();
  return (
    <section className="section wrap page" aria-labelledby="t">
      <div className="ghost-wrap rv"><span className="ghost-head" aria-hidden="true">دریافت</span>
        <h2 id="t" className="over-ghost">نصبِ بی‌امضا</h2>
      </div>
      <p className="sub center rv">بی‌امضا دیگر PWA نیست؛ <strong>اپ بومی</strong> برای <bdi dir="ltr">Android</bdi> و <bdi dir="ltr">iOS</bdi> با Tauri — بدون فروشگاه‌داریِ اجباری، بدون ثبت‌نام.</p>

      <div className="dl-cards">
        <article className="dl-card rv">
          <header><span className="dl-os" aria-hidden="true">🤖</span><h3>اندروید</h3></header>
          <ol className="dl-steps">{ANDROID.map((s, i) => <li key={i}>{s}</li>)}</ol>
          <a className="btn btn-accent" href={REPO + '/releases'} target="_blank" rel="noreferrer noopener"><IDownload /> دانلود APK</a>
        </article>
        <article className="dl-card rv" style={{ transitionDelay: '90ms' }}>
          <header><span className="dl-os" aria-hidden="true">🍎</span><h3>آیفون / آیپد</h3></header>
          <ol className="dl-steps">{IOS.map((s, i) => <li key={i}>{s}</li>)}</ol>
          <a className="btn btn-accent" href={REPO + '/releases'} target="_blank" rel="noreferrer noopener"><IDownload /> دانلود IPA</a>
        </article>
      </div>

      <div className="dlband rv" style={{ marginTop: '2.2rem' }}>
        <Star className="dl-star" />
        <p>بی‌امضا فقط یک اپ است — نسخه‌ی مرورگری ندارد. قبل از نصب، یه نگاه به داخلِ اپ بنداز.</p>
        <div className="btn-row center">
          <Link className="btn btn-ghost" href="/shots/">دیدن تصاویر از داخلِ اپ</Link>
        </div>
      </div>
    </section>
  );
}
