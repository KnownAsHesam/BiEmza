'use client';
/* ---------- ریویلِ آرام هنگام آکرول — همان useReveal اصلی ---------- */
import { useEffect } from 'react';

export function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.rv:not(.in)'));
    if (!('IntersectionObserver' in window)) {
      els.forEach(e => e.classList.add('in'));
      return;
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(e => e.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(es => {
      es.forEach(x => {
        if (x.isIntersecting) {
          x.target.classList.add('in');
          io.unobserve(x.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -7% 0px' });
    els.forEach(e => io.observe(e));
    return () => io.disconnect();
  }, []);
}
