'use client';
/* ---------- ۴۰۴ — پورت NotFound.jsx ---------- */
import Link from 'next/link';
import { Star } from '../defs';
import { useReveal } from './reveal';

export default function NotFound() {
  useReveal();
  return (
    <section className="section wrap page nf" aria-labelledby="t">
      <Star className="nf-star" />
      <p className="nf-code">۴۰۴</p>
      <h2 id="t">این صفحه امضا نشده…</h2>
      <p className="sub center">آدرسی که دنبالش بودی اینجا نیست؛ شاید توی دفترچه‌ی دیگری باشد.</p>
      <div className="btn-row center">
        <Link className="btn btn-accent" href="/">برگرد به خانه</Link>
        <Link className="btn btn-ghost" href="/shots/">دیدن تصاویر اپ</Link>
      </div>
    </section>
  );
}
