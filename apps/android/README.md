# apps/android — پوستهٔ اندروید بی‌امضا (Tauri 2)

شِل اختصاصی اندروید؛ فرانت‌اند از `../dist` (کپیِ خروجی static export ریشه) لود می‌شود.

## پیش‌نیازها
- Rust: `rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android`
- Android Studio (SDK + NDK) و متغیر `ANDROID_HOME`
- نصب وابستگی‌ها از ریشهٔ ریپو: `npm install`

## ساخت
از ریشهٔ ریپو:
```sh
npm run app:android        # init + بیلد APK
```
یا دستی داخل همین پوشه:
```sh
npm run android:init       # فقط بار اول → src-tauri/gen/android
npm run android:build      # APK عمومی
npm run android:build:split  # APK جدا برای هر ABI
```
خروجی: `src-tauri/gen/android/app/build/outputs/apk/`

در CI (`.github/workflows/mobile-build.yml`) خروجی‌ها با نام تمیز در
`out-apk/` جمع می‌شوند: `arm64-v8a`، `armeabi-v7a` و `universal`.
