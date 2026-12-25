<div dir="rtl">

# معماری

## یک کد، دو بیلدِ جدا (Next.js 16 + Tauri 2)

کل پروژه یک اپ **Next.js 16 (App Router) + TypeScript + Tailwind CSS 4** است.
اپ موبایل همان فرانت‌اند است که **Tauri 2 (Rust)** داخل وب‌ویو بومی اندروید و iOS اجرا می‌کند.

**سایت و اپ دو بیلدِ کاملاً جدا هستند — هیچ‌کدام داخل دیگری نیست** (بیلد با `scripts/build.mjs`):

| بیلد | دستور | خروجی | محتوا |
| --- | --- | --- | --- |
| سایت (گیت‌هاب‌پیج) | `TARGET=site BASE=/BiEmza/ npm run build:pages` | `out/` | فقط لندینگ — مسیر `/app` وجود ندارد |
| اپ موبایل | `TARGET=app npm run build:app` | `out/` → `apps/<platform>/dist` | فقط دفترچهٔ خاطرات در `index.html` — هیچ صفحه‌ای از لندینگ |

بعد از هر بیلد، اسکریپت ادعاهای سخت را چک می‌کند؛ اگر حتی یک متن/صفحه از دیگری
در خروجی نشت کرده باشد، بیلد شکست می‌خورد. تست‌ها هم همین را دوباره تایید می‌کنند
(`test:links` برای سایت، `test:app` برای اپ).

مسیرهای سورس (App Router):

| مسیر | صفحه |
| --- | --- |
| `/` `/features/` `/shots/` `/download/` `/about/` `/contact/` | لندینگ (گروه `(site)`) — فقط در بیلد سایت |
| `/privacy-policy/` `/terms/` | اسناد حقوقی — فقط در بیلد سایت |
| `/` (بیلد اپ) | دفترچهٔ خاطرات — فقط در باندل اپ؛ در بیلد سایت `/app` وجود ندارد |
| `*` | ۴۰۴ («این صفحه امضا نشده») |

ساختار پوشه‌ها:

```
/                    ریشهٔ ریپو — پروژهٔ Next.js (فرانت‌اند مشترک اپ و سایت)
  src/app/           روت‌های App Router (گروه (site) با پوستهٔ سایت؛ ریشهٔ اپ با بیلدِ TARGET=app ساخته می‌شود)
  src/appui/         صفحه‌های دفترچه (Onboarding/Timeline/Composer/Search/Settings)
  src/lib/           lib.ts (منطق) + storage.ts (لایهٔ ذخیره‌سازی) + tauri-share.ts
  src/site/          صفحه‌های لندینگ
  src/styles/        Tailwind 4 + base/app/site CSS
  app-icon.png       آیکونِ اصلیِ برند — مبنا برای همهٔ آیکون‌های پلتفرم‌ها (scripts/make-app-icon.mjs)
apps/android/       شِل اختصاصی اندروید — Tauri 2 + Rust
  src-tauri/          src/lib.rs، capabilities/، icons/ (ستارهٔ برند، نه پیش‌فرض تَوری)، tauri.conf.json
apps/ios/           شِل اختصاصی iPhone/iPad — Tauri 2 + Rust
  src-tauri/          همان الگوی اندروید
tests/              تست‌های واحد lib (bun test)
```

خروجی استاتیک هیچ‌جا کامیت نمی‌شود — `out/` و `apps/<platform>/dist/` هر بار تازه بیلد می‌شوند.

## اپ موبایل — نه صفحهٔ مرورگر

اپ تَوری مستقیماً `apps/<platform>/dist/index.html` را باز می‌کند که **خودِ دفترچهٔ
خاطرات** است (بیلد `TARGET=app`). لندینگ فقط در گیت‌هاب‌پیج است و هیچ دکمه‌ای به
نسخهٔ مرورگری وجود ندارد — بی‌امضا نسخهٔ مرورگری ندارد.

آیکونِ لانچر هم از `app-icon.png` (ستارهٔ صورتیِ برند روی کاشی تیره) ساخته می‌شود:
`cd apps/android && npx tauri icon ../../app-icon.png` — در CI این گام خودکار است.

جزئیات اپ: [`DiaryApp.tsx`](../src/appui/DiaryApp.tsx).

## حافظهٔ محلی (بدون سرور) — لایهٔ storage.ts

| کلید | محتوا | مرورگر | اپ تاوری |
| --- | --- | --- | --- |
| `bm-entries` | آرایه‌ی خاطره‌ها `{id, text, mood, media?, createdAt, updatedAt}` | localStorage | `appDataDir/bm-entries.json` |
| `bm-settings` | `{theme, cal, onboarded}` | localStorage | `appDataDir/bm-settings.json` |
| `bm-moods` | برچسب‌های حس سفارشی | localStorage | `appDataDir/bm-moods.json` |
| `bm-theme` | `dark` یا `light` (فقط وب) | localStorage | — (از bm-settings) |
| `m*` | Blob رسانه (عکس/فیلم/ویس) | IndexedDB | `appDataDir/media/` |

همه‌ی خواندن/نوشتن از [`lib/storage.ts`](../src/lib/storage.ts) می‌گذرد که در اولین استفاده
تشخیص می‌دهد داخل تاوری هستیم (`__TAURI_INTERNALS__`) یا مرورگر؛ هیچ درخواست شبکه‌ای
(fetch/XHR/WebSocket) در اپ وجود ندارد — آفلاینِ واقعی.

## تاریخ

الگوریتم استاندارد جلالی (jalaali) بدون وابستگی در `lib.ts` پیاده شده و با
تاریخ‌های مرجع تست می‌شود (نوروز ۱۴۰۵، مرز ماه‌ها، اسفند غیر کبیسه). تقویم پیش‌فرض میلادی است و
از تنظیمات به شمسی عوض می‌شود. همهٔ اعداد با `fa()` فارسی می‌شوند.

## ذخیره‌سازی و اشتراک‌گذاری

- خروجی TXT (قالب انسانی با تاریخ و حس) و JSON (کامل برای بکاپ)
- وب: اشتراک‌گذاری با Web Share API (`navigator.share`) و فالبکِ دانلود مستقیم
- اپ تاوری: نوشتن فایل در `appCacheDir` با پلاگین fs و باز کردن شیت اشتراک سیستمی
  با پلاگین share ([`tauri-share.ts`](../src/lib/tauri-share.ts))

## اپ موبایل (apps/android و apps/ios)

اپ موبایل با **Tauri 2 (Rust)** ساخته شده:

- همان صفحه‌ها و طراحی عیناً (`src/appui/`) — همان UI، تمام‌صفحهٔ وب‌ویو بومی؛ بدون هیچ ردی از لندینگ
- `tauri.conf.json`: شناسهٔ `ir.biemza.app`، CSP سختگیرانه (بدون connect خارجی)، آیکون‌ها
- `capabilities/mobile.json`: فقط دسترسی خواندن/نوشتن پوشهٔ دادهٔ خود اپ + share — **هیچ مجوز شبکه‌ای تعریف نشده**
- ضبط عکس/فیلم/ویس با همان MediaRecorder وب (دوربین/میکروفون وب‌ویو)
- جهت قفل به portrait در `tauri.android.conf.json` / `tauri.ios.conf.json` (تولیدشده با tauri init)

</div>
