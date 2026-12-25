// بی‌امضا — نقطهٔ ورود دسکتاپ (بیلد موبایل از lib.rs استفاده می‌کند)
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
  biemza_lib::run()
}
