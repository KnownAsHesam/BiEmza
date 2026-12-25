/** BiEmza — پیکربندی Next.js 16 (App Router)
    وب: static export (خروجی out/) برای گیت‌هاب‌پیج/دامنهٔ شخصی
    تاوری: از همان out/ (به‌صورت apps/<platform>/dist) داخل اپ موبایل استفاده می‌کند
    basePath از env می‌آید — build.mjs مقدار NEXT_PUBLIC_BASE را ست می‌کند
    (مثلاً BASE=/BiEmza/ برای گیت‌هاب‌پیج؛ بدون آن، ریشهٔ '/') */
import type { NextConfig } from 'next';

const raw = process.env.NEXT_PUBLIC_BASE || '/';
let base = raw.endsWith('/') && raw !== '/' ? raw.slice(0, -1) : raw;
if (base === '/') base = '';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: base || undefined,
  images: { unoptimized: true },
};

export default nextConfig;
