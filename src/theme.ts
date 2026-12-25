/* تم روشن/تاریک — با انیمیشنِ وایپ (پاک‌کنِ دایره‌ای) از محل دکمه
   از View Transitions API استفاده می‌کنیم؛ مرورگرهای قدیمی: تغییرِ نرم ساده */
const KEY = 'bm-theme';

export const getTheme = (): 'light' | 'dark' =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

export function applyTheme(t: 'light' | 'dark'): void {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem(KEY, t); } catch {}
  document.querySelectorAll('meta[name=theme-color]').forEach(m => {
    m.setAttribute('content', t === 'light' ? '#E9E9EE' : '#0B0B0D');
  });
}

export function initTheme(): void {
  let t: string | null = null;
  try { t = localStorage.getItem(KEY); } catch {}
  if (!t) t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
}

/* قلبِ ویپ: صفحه‌ی بعدی به‌شکل دایره‌ای از محل کلیک باز می‌شود */
export function toggleTheme(ev?: { clientX?: number; clientY?: number }): 'light' | 'dark' {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduce && document.startViewTransition) {
    const x = ev && Number.isFinite(ev.clientX) ? ev.clientX! : innerWidth / 2;
    const y = ev && Number.isFinite(ev.clientY) ? ev.clientY! : 56;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    let vt: ViewTransition;
    try { vt = document.startViewTransition(() => applyTheme(next)); } catch { applyTheme(next); return next; }
    vt.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${r}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 640,
          easing: 'cubic-bezier(.7,0,.3,1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    }).catch(() => {});
  } else {
    applyTheme(next);
  }
  return next;
}
