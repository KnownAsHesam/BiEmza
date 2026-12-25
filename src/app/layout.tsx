import type { Metadata, Viewport } from 'next';
import '../styles/globals.css';

/* بی‌امضا — ریشهٔ App Router؛ همان head و متادیتای سایت قبلی
   تم اولیه با اسکریپت inline (قبل از رندر) اعمال می‌شود — initTheme سمت کلاینت است */

/* مسیر پایه — با basePath گیت‌هاب‌پیج (/BiEmza) آیکون‌ها هم درست لود می‌شوند */
const B = process.env.NEXT_PUBLIC_BASE || '/';

export const metadata: Metadata = {
  title: 'بی‌امضا (BiEmza) — دفتر خاطرات شخصی تو',
  description: 'بی‌امضا یک دفتر خاطرات شخصی کاملاً آفلاین با تجربه‌ی تایم‌لاین است؛ بدون لایک، بدون فالوور. متن و حسِ روز — روی دستگاه خودت، نه سرور ما.',
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://biemza.ir/' },
  openGraph: {
    type: 'website',
    siteName: 'BiEmza · بی‌امضا',
    locale: 'fa_IR',
    title: 'بی‌امضا (BiEmza) — دفتر خاطرات شخصی تو',
    description: 'تایم‌لاینی مثل توییتر، ولی فقط مال خودت؛ کاملاً آفلاین، بدون سرور، بدون فالوور.',
    url: 'https://biemza.ir/',
    images: [{ url: 'https://biemza.ir/img/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'بی‌امضا (BiEmza) — دفتر خاطرات شخصی تو',
    description: 'تایم‌لاینی مثل توییتر، ولی فقط مال خودت؛ کاملاً آفلاین، بدون سرور، بدون فالوور.',
    images: ['https://biemza.ir/img/og-image.png'],
  },
  icons: {
    icon: [
      { url: B + 'icons/favicon.svg', type: 'image/svg+xml' },
      { url: B + 'icons/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: B + 'icons/favicon-48.png', type: 'image/png', sizes: '48x48' },
    ],
    apple: B + 'icons/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0B0B0D' },
    { media: '(prefers-color-scheme: light)', color: '#E9E9EE' },
  ],
};

/* تم را قبل از رندر اعمال کن تا فلشِ سفید/سیاه نداشته باشیم */
const themeInit = `try{var t=null;try{t=localStorage.getItem('bm-theme')}catch(e){}
if(!t)t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';
document.documentElement.dataset.theme=t;}catch(e){}`;

/* پاسخگوی خطای خاموش — فقط داخل تاوری فعال می‌شود (روی وب بی‌اثر است):
   وقتی اپ سالم باز شود هیچ چیزی دیده نمی‌شود؛ ولی اگر جایی از بوت خطا بدهد
   یا معطل بماند، یک نشانگر کوچک گوشهٔ بالا پیامِ دقیقِ خطا یا شمارهٔ مرحله‌ای
   که متوقف شده را نشان می‌دهد — تا روی دستگاه واقعی دیگر مجبور به حدس نباشیم.
   مراحل: ۱=HTML/JS موتور زنده، ۲=باندل اصلی ارزیابی شد، ۳=ری‌اکت سوار شد،
   ۴=محتوا رندر شد (آنبوردینگ یا تایم‌لاین) */
const sentinel = `(function(){
try{
var h=location.hostname,p=location.protocol;
if(!(h==='tauri.localhost'||h==='asset.localhost'||h==='ipc.localhost'||p==='tauri:'||p==='asset:'))return;
var el=null,stage='1',done=false;
function chip(){if(!el){el=document.createElement('div');el.style.cssText='position:fixed;top:2px;left:2px;z-index:2147483647;font:bold 12px monospace;background:#111;color:#8f8;padding:3px 7px;border-radius:6px;max-width:94vw;white-space:pre-wrap;display:none';(document.body||document.documentElement).appendChild(el);}return el;}
window.__bmS=function(n){try{stage=String(n);if(n==='4'&&!done){done=true;setTimeout(function(){if(el)el.style.display='none';},1500);}}catch(e){}};
function fail(msg){try{var c=chip();c.style.display='block';c.style.background='#7a1010';c.style.color='#ffd7d7';c.textContent='مرحله '+stage+' | '+String(msg).slice(0,300);}catch(e){}}
window.addEventListener('error',function(e){if(e&&e.message)fail(e.message+' @'+String(e.filename||'').split('/').pop()+':'+e.lineno);});
window.addEventListener('unhandledrejection',function(e){fail('promise: '+String((e&&e.reason&&(e.reason.stack||e.reason.message))||e.reason||'').slice(0,300));});
setTimeout(function(){if(!done)fail('stuck — تا مرحله '+stage+' رفت و بیشتر پیش نرفت');},15000);
window.__bmS('1');
}catch(e){}})();`;

const schema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'BiEmza',
  alternateName: 'بی‌امضا',
  applicationCategory: 'LifestyleApplication',
  operatingSystem: 'Android, iOS, Web',
  description: 'دفتر خاطرات شخصی کاملاً آفلاین با تجربه‌ی تایم‌لاین؛ بدون لایک، بدون فالوور، بدون سرور.',
  inLanguage: 'fa',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  softwareVersion: '1.0.0',
  author: { '@type': 'Person', name: 'KnownAsHesam' },
  codeRepository: 'https://github.com/KnownAsHesam/BiEmza',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: sentinel }} />
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </head>
      <body>
        {/* سمبل‌های SVG مشترک (گلبرگ لوگو) — همان defs مخفی index.html قبلی */}
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs>
          <path id="p" d="M0-1C4.5-7 5.5-15 0-22C-5.5-15-4.5-7 0-1Z" />
        </defs></svg>
        {children}
      </body>
    </html>
  );
}
