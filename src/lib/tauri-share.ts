/* ---------- اشتراک‌گذاری سیستمی در تاوری (TypeScript) ----------
   فایل را در فولدر موقت می‌نویسد و شیت اشتراک سیستمی موبایل را باز می‌کند —
   معادل expo-sharing در نسخهٔ React Native قبلی.
   پلاگین: tauri-plugin-share (کامند plugin:share|share_file) */

export async function shareFile(name: string, blob: Blob, _text: string): Promise<'shared' | 'saved' | 'error'> {
  try {
    const { writeFile } = await import('@tauri-apps/plugin-fs');
    const { appCacheDir, join } = await import('@tauri-apps/api/path');
    const { shareFile: share } = await import('tauri-plugin-share');

    const dir = await appCacheDir();
    const path = await join(dir, name);
    const buf = new Uint8Array(await blob.arrayBuffer());
    await writeFile(path, buf);
    await share(path, blob.type || 'text/plain');
    return 'shared';
  } catch {
    return 'error';
  }
}
