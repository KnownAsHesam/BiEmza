<div dir="rtl">

# انتشار

## ۱) گیت‌هاب‌پیج (خودکار)

فایل [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) از قبل در مخزن است.
کافی است پروژه را روی شاخهٔ `main` پوش کنی؛ وروک‌فلوی «Deploy to GitHub Pages»:

1. `npm ci` در ریشهٔ ریپو
2. بیلد Next با `BASE=/BiEmza/` (static export به `out/`)
3. انتشار `out/` روی Pages

سپس در تنظیمات مخزن: **Settings → Pages → Source: GitHub Actions**

آدرس نهایی: `https://knownashesam.github.io/BiEmza/`

## ۲) دامنهٔ شخصی (مثل biemza.ir)

```bash
cd app
npm run build          # با basePath=/ پیش‌فرض
```

خروجی `out/` را روی هاست (Netlify، Cloudflare Pages، هاست خودت) آپلود کن.
Next با `trailingSlash: true` برای هر مسیر `index.html` می‌سازد؛ برای fallback هم
`404.html` در خروجی هست.

- **Netlify**: فایل `_redirects` با محتوای `/*  /index.html  200` در out
- **Nginx**: `try_files $uri $uri/ /index.html;`
- **Cloudflare Pages**: تنظیم «Single-page application» را روشن کن

## ۳) Spline (صحنهٔ سه‌بعدی هیرو)

هیروی لندینگ runtime رسمی Spline را از پکیج npm (چانک جدا) بار می‌کند و
صحنه از همان دامنهٔ خودمان سرو می‌شود. اگر لود نشود یا آهسته باشد، به‌صورت خودکار
**ستارهٔ متحرک محلی** جایگزین می‌شود؛ هیچ‌وقت صفحه خالی نمی‌ماند.

برای صحنهٔ خودت، در [`Home.tsx`](../src/site/Home.tsx) مقدار `SPLINE_SCENE` را با
آدرس صحنهٔ خودت (از ادیتور Spline) عوض کن و فایل را در `public/spline/` بگذار.

## ۴) اپ موبایل (Tauri)

ورک‌فلوی [mobile-build.yml](../.github/workflows/mobile-build.yml):

- پوش به `main` → بیلد APK ها (اندروید) و IPA (iOS) + artifact در تب Actions
- پوش تگ `v*` (مثل `v1.0.0`) → Release پیش‌نویس با همهٔ فایل‌ها + `INSTALL-GUIDE.txt`

## نکته‌های SEO

- `robots.txt` و `sitemap.xml` روی دامنهٔ `biemza.ir` تنظیم‌اند؛ برای دامنهٔ دیگر مقدار داخلشان را عوض کن.
- OG-image (۱۲۰۰×۶۳۰) با `npm run og` از هیرو ساخته می‌شود.
- هر صفحه title و توضیح خودش را دارد (متادیتای App Router در `layout.tsx` و صفحه‌ها) و URLها تمیزند.

</div>
