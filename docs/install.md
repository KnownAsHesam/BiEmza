<div dir="rtl">

# نصب و اجرا

## وب (سایت + نسخهٔ مرورری دفترچه)

### پیش‌نیازها

- **Node.js 20+** (پیشنهاد: ۲۲) — از [nodejs.org](https://nodejs.org) یا nvm
- **npm 10+** (همراه Node نصب می‌شود)
- مرورگر مدرن (کروم/اج/سافاری/فایرفاکس)

### اجرا

```bash
cd BiEmza
npm install     # فقط بار اول
npm run dev      # سرور توسعه روی http://localhost:3000
```

- صفحهٔ اصلی سایت: `http://localhost:3000/`
- دفترچهٔ خاطرات (نسخهٔ مرورری): `http://localhost:3000/app/`

## اپ موبایل (Tauri 2 — اندروید / iOS)

### پیش‌نیازها

- **Rust** از [rustup.rs](https://rustup.rs)
- **اندروید:** Android Studio (SDK + NDK 25+) و JDK 17 — [راهنمای رسمی Tauri](https://tauri.app/start/prerequisites/)
- **iOS:** مک با Xcode 15+ (بیلد iOS فقط روی مک ممکن است)

### اجرای توسعه روی دستگاه

```bash
cd BiEmza/apps/android
npm install
npm run android:dev           # روی دستگاه/امولاتور اندروید وصل‌شده

# روی مک:
cd BiEmza/apps/ios
npm install
npm run ios:dev               # شبیه‌ساز/دستگاه iOS
```

### نصب واقعی روی گوشی

```bash
cd BiEmza/apps/android
npx tauri android init --ci                       # یک‌بار (پروژه gen ساخته می‌شود)
npx tauri android build --apk --split-per-abi     # سه APK

# روی مک:
cd BiEmza/apps/ios
npx tauri ios init
npx tauri ios build --target aarch64              # IPA
```

یا ساده‌تر: فایل‌های آماده را از [Releases مخزن](https://github.com/KnownAsHesam/BiEmza/releases)
دانلود کن (اندروید: APK مستقیم؛ iOS: IPA با سایدلود Sideloadly/AltStore).

## نکته‌ها

- پوشهٔ `out/` در سورس نیست (عمداً) — برای خروجی، [بیلد](build.md) بگیر.
- فونت Croissant در `src/fonts` قرار دارد و با بیلد هش و با هر basePath درست سرو می‌شود؛ نیازی به CDN یا گوگل‌فونت نیست.
- اگر پورت ۳۰۰۰ اشغال بود: `npm run dev -- --port 3001`
- داده‌های اپ بومی در پوشهٔ دادهٔ خود اپ (fs تاوری) ذخیره می‌شود و هرگز جایی ارسال نمی‌شود.

</div>
