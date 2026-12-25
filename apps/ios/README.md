# apps/ios — پوستهٔ iOS بی‌امضا (Tauri 2)

شِل اختصاصی iPhone/iPad؛ فرانت‌اند از `../dist` (کپیِ خروجی static export ریشه) لود می‌شود.
بیلد iOS فقط روی macOS ممکن است (قانون اپل).

## پیش‌نیازها
- Xcode: `xcode-select --install`
- Rust: `rustup target add aarch64-apple-ios aarch64-apple-ios-sim x86_64-apple-ios`
- نصب وابستگی‌ها از ریشهٔ ریپو: `npm install`

## ساخت
از ریشهٔ ریپو:
```sh
npm run app:ios
```
یا دستی داخل همین پوشه:
```sh
npm run ios:init           # فقط بار اول → src-tauri/gen/apple
npm run ios:build          # نیازمند امضای اپل
npm run ios:build:nosign   # IPA بدون امضا (برای Sideloadly / AltStore)
```

در CI (`macos-latest`) با `--no-sign` یک IPA unsigned برای arm64 ساخته می‌شود؛
راهنمای نصب: `docs/INSTALL-GUIDE.txt` (Sideloadly / AltStore).
