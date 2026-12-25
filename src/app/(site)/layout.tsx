import SiteShell from '../../site/SiteShell';

/* همهٔ صفحه‌های سایت داخل پوستهٔ مشترک (هدر/فوتر) */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
