/* بی‌امضا — پوستهٔ تاوری ۲ (اندروید / iOS)
   اپ کاملاً آفلاین است: هیچ دسترسی شبکه‌ای تعریف نشده و ردیابی وجود ندارد.
   ذخیره‌سازی: پلاگین fs در پوشهٔ دادهٔ خود اپ؛ اشتراک‌گذاری: پلاگین share */

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_fs::init())
    .plugin(tauri_plugin_share::init())
    .run(tauri::generate_context!())
    .expect("خطا در اجرای بی‌امضا");
}
