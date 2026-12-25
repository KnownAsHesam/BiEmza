<div dir="rtl">

# بیلد

## وب (Next.js static export)

```bash
cd BiEmza          # پروژه در ریشهٔ ریپوست
npm install        # فقط بار اول
npm run build:web  # خروجی در out/
```

اسکریپت [build.mjs](../scripts/build.mjs) سه کار می‌کند:

1. **همگام‌سازی تصاویر** — همهٔ PNGهای `shots/` داخل `public/img/shots/` کپی می‌شوند تا
   گالری سایت و مارکی card-orbit تصویر داشته باشند.
2. **بیلد Next** — `next build` با `output: 'export'`؛ خروجی در `out/`
3. **`out/404.html`** — Next خودش از صفحهٔ not-found می‌سازد؛ اگر نبود از index کپی می‌شود (fallback گیت‌هاب‌پیج)

### basePath

- دامنهٔ شخصی (پیش‌فرض): `npm run build` → همهٔ مسیرها از `/` سرو می‌شوند.
- گیت‌هاب‌پیج: `BASE=/BiEmza/ npm run build` (مثل ورک‌فلوی pages.yml)

همهٔ مسیرهای داخلی (عکس‌ها، صحنهٔ Spline، لینک‌ها) با `NEXT_PUBLIC_BASE` ساخته می‌شوند؛
با هر دو base بیلد بگیر، همان‌طور کار می‌کند.

### پیش‌نمایش بیلد

```bash
npm run serve      # سرور استاتیک با SPA fallback روی ۴۱۷۳
```

### خروجی

`out/` شامل فایل‌های نهایی است: HTML هر مسیر، JS/CSS هش‌دار، فونت‌ها، آیکون‌ها،
صحنهٔ `spline/scene.splinecode`، `robots.txt`، `sitemap.xml` و تصاویر شات.
**در سورس ذخیره نمی‌شود و بخشی از zip نیست** — همیشه با بیلد تولید می‌شود.

## اپ موبایل (Tauri 2 — اندروید / iOS)

### پیش‌نیازها

- **Rust** (rustup) + تارگت‌ها: `rustup target add aarch64-linux-android armv7-linux-androideabi aarch64-apple-ios`
- **اندروید:** Android Studio (SDK + NDK) و Java 17 — یا فقط GitHub Actions (ورک‌فلوی آماده)
- **iOS:** مک با Xcode 15+ و Xcode Command Line Tools

### بیلد APK اندروید

```bash
cd BiEmza/apps/android
npm install
# تولید پروژهٔ اندروید (بار اول — پروژه در src-tauri/gen/android ساخته می‌شود):
npx tauri android init
# بیلد — سه APK برای هر پردازنده:
npx tauri android build --apk --split-per-abi
# خروجی: apps/android/src-tauri/gen/android/app/build/outputs/apk/*/release/*.apk
```

### بیلد IPA iOS

```bash
cd BiEmza/apps/ios   # شِل iOS در apps/ios/src-tauri است
npx tauri ios init
npx tauri ios build --target aarch64
# خروجی (با حساب اپل/امضا): apps/ios/src-tauri/gen/apple/build/arm64/BiEmza.ipa
```

بدون حساب اپل (مثل CI): بیلد archive با امضای خاموش و بسته‌بندی دستی IPA:

```bash
cd BiEmza/app
export CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY=""
npx tauri ios build --target aarch64 || true   # archive ساخته می‌شود؛ export شکست طبیعی است
APP=$(find src-tauri/gen/apple ~/Library/Developer/Xcode/Archives -type d -path "*Applications*.app" 2>/dev/null | head -1)
mkdir Payload && cp -R "$APP" Payload/ && zip -qry BiEmza-unsigned.ipa Payload
# خروجی: BiEmza-unsigned.ipa — امضا با Sideloadly/AltStore طبق docs/INSTALL-GUIDE.txt
```

### بیلد خودکار (GitHub Actions)

فایل [mobile-build.yml](../.github/workflows/mobile-build.yml) همه‌چیز را خودکار می‌سازد:

- پوش به `main` → فقط دیپلوی سایت روی GitHub Pages (فایل [pages.yml](../.github/workflows/pages.yml))
- پوش تگ `v*` مثل `git tag v1.0.0 && git push origin v1.0.0` → بیلد موبایل (APK و IPA) + انتشار Release پیش‌نویس با همهٔ فایل‌ها + `INSTALL-GUIDE.txt` (فایل [mobile-build.yml](../.github/workflows/mobile-build.yml))

### امضای اندروید (اختیاری — برای Play Store)

بیلد ریلیز با keystore دیباگ قالب امضا می‌شود و روی دستگاه واقعی نصب می‌شود.
برای Play Store یک keystore واقعی بساز و در `apps/android/src-tauri/gen/android/keystore.properties`
تنظیمش کن (راهنمای کامل: مستندات Tauri — Code Signing Android).

### انتشار APK

فایل APK را به‌عنوان Release در گیت‌هاب منتشر کن؛ صفحه‌ی «دریافت» سایت به
[Releases](https://github.com/KnownAsHesam/BiEmza/releases) لینک است.

</div>
