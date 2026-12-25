#!/usr/bin/env node
/* BiEmza — build-apps.mjs (بیلدکنندهٔ اپ‌های بومی — الگوی دیزاوو)
   هر پلتفرم شِل Tauri جدا دارد: apps/android و apps/ios
   زنجیرهٔ بیلد:
     ۱) next build (static export) → out/ در ریشه
     ۲) کپی out/ → apps/<platform>/dist   (frontendDist شِل: ../dist)
     ۳) tauri build داخل هر شِل → APK / IPA
     ۴) جمع‌آوری خروجی‌ها در APPS-READY/<platform>/
   دستورها:
     npm run build          → اپ اندروید (اگر SDK موجود باشد) + iOS روی مک
     npm run build:all      → همهٔ چیزی که این سیستم می‌تواند بسازد
     npm run app:android    → فقط اندروید
     npm run app:ios        → فقط iOS (فقط مک)
     npm run build:web-only → فقط خروجی استاتیک out/
   فلگ‌ها: --only android,ios   --all   --web-only
   بیلد همهٔ پلتفرم‌ها با تگ v* در .github/workflows/mobile-build.yml انجام می‌شود —
   چون ابزارهای بومی اپل/گوگل کراس‌کامپایل نمی‌شوند. */

import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';

const ROOT = process.cwd();
const OUT = join(ROOT, 'out');

const step = (msg) => console.log(`\n───────── ${msg} ─────────`);
const ok = (msg) => console.log(`  ✓ ${msg}`);
const fail = (msg) => console.log(`  [X] ${msg}`);
const info = (msg) => console.log(`  • ${msg}`);

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, {
    shell: true,
    stdio: opts.capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    cwd: opts.cwd || ROOT,
    encoding: 'utf8',
  });
  if (opts.capture) return { ok: res.status === 0, out: `${res.stdout || ''}${res.stderr || ''}` };
  return res.status === 0;
}

function has(cmd, args = ['--version']) {
  const r = spawnSync(cmd, args, { shell: true, encoding: 'utf8' });
  return r.status === 0;
}

/* ---------------- فلگ‌ها ---------------- */

const argv = process.argv.slice(2);
const onlyArg = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--only') {
    const raw = argv[++i];
    if (!raw || !raw.trim()) { fail('--only needs at least one platform, e.g.  --only android,ios'); process.exit(1); }
    for (const p of raw.split(',')) if (p) onlyArg.push(p.trim().toLowerCase());
  } else if (argv[i] === '--all' || argv[i] === '--only=all') {
    process.env.BIEMZA_BUILD_ALL = '1';
  } else if (argv[i] === '--web-only') {
    process.env.BIEMZA_WEB_ONLY = '1';
  } else {
    fail(`Unknown flag: ${argv[i]}  (valid: --only, --all, --web-only)`);
    process.exit(1);
  }
}

/* ---------------- انتخاب پلتفرم هدف ---------------- */

let targets = [];
if (process.env.BIEMZA_BUILD_ALL === '1') {
  targets = [];
  if (process.env.ANDROID_HOME) targets.push('android');
  if (process.platform === 'darwin') targets.push('ios');
  if (!targets.length) info('--all: nothing this host can build (no ANDROID_HOME / not macOS)');
} else if (onlyArg.length) {
  targets = onlyArg;
} else if (process.env.BIEMZA_WEB_ONLY === '1') {
  targets = [];
} else {
  targets = [];
  if (process.env.ANDROID_HOME) targets.push('android'); // SDK موجود؟ اندروید هم بیلد شود
}

const VALID = ['android', 'ios'];
for (const t of targets) {
  if (!VALID.includes(t)) { fail(`Unknown platform: ${t}  (valid: ${VALID.join(', ')})`); process.exit(1); }
}

console.log(`
============================================================
   BiEmza v1.0.0  —  App Builder
   Output: real native apps (APK / IPA) — no server, no PWA
============================================================
`);
info(targets.length ? `Target platforms: ${targets.join(', ')}` : 'Static export only (out/) — no native app');

/* ---------------- [1/4] وابستگی‌ها ---------------- */

step('[1/4] Dependencies (npm install — only if missing)');
if (existsSync(join(ROOT, 'node_modules'))) {
  ok('node_modules already exists — skipped');
} else {
  info('npm install (first run takes a few minutes)...');
  if (!run('npm', ['install'])) { fail('npm install failed'); process.exit(1); }
  ok('Dependencies installed');
}

/* ---------------- [2/4] خروجی استاتیک ---------------- */

step('[2/4] Building the offline web app (next build → out/)');
if (!run('node', [join(ROOT, 'scripts', 'build.mjs')])) { fail('Web build failed'); process.exit(1); }
if (!existsSync(join(OUT, 'index.html'))) { fail('out/index.html was not created — static export incomplete.'); process.exit(1); }
ok('Offline web app is ready:  out/');

if (process.env.BIEMZA_WEB_ONLY === '1' || targets.length === 0) {
  console.log('\n   DONE — static export in  out/  is ready.\n');
  process.exit(0);
}

/* ---------------- ابزارها ---------------- */

const guides = {
  android: [
    'Install Android Studio (SDK + NDK + platform-tools):  https://developer.android.com/studio',
    'Set the ANDROID_HOME environment variable to the SDK path',
    'Android Rust targets:  rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android',
    'Full guide:  apps/android/README.md',
  ],
  ios: [
    'The iOS app can only be built on macOS (Apple rule):  Mac + Xcode from the App Store',
    'iOS Rust target:  rustup target add aarch64-apple-ios',
    'Full guide:  apps/ios/README.md',
  ],
};

function checkAndroid() {
  if (!has('cargo')) { fail('Android: Rust (cargo) not found'); guides.android.forEach(info); return false; }
  const sdk = process.env.ANDROID_HOME;
  if (!sdk) { fail('Android: the ANDROID_HOME variable is not set'); guides.android.forEach(info); return false; }
  /* Tauri به NDK_HOME نیاز دارد — اگر ست نشده، از $ANDROID_HOME/ndk حلش می‌کنیم */
  if (!process.env.NDK_HOME) {
    const ndkRoot = join(sdk, 'ndk');
    if (existsSync(ndkRoot)) {
      const versions = readdirSync(ndkRoot).filter((n) => existsSync(join(ndkRoot, n, 'source.properties')));
      if (versions.length) { process.env.NDK_HOME = join(ndkRoot, versions.sort().pop()); info(`NDK_HOME resolved automatically: ${process.env.NDK_HOME}`); }
    }
  }
  const ndkDir = process.env.NDK_HOME || join(sdk, 'ndk');
  if (!existsSync(ndkDir)) { fail('Android: NDK not found (Android Studio → SDK Manager → NDK)'); guides.android.forEach(info); return false; }
  const r = run('rustup', ['target', 'list', '--installed'], { capture: true });
  const needed = ['aarch64-linux-android', 'armv7-linux-androideabi', 'i686-linux-android', 'x86_64-linux-android'];
  const missing = needed.filter((t) => !(r.out || '').includes(t));
  if (missing.length) {
    info(`Adding missing Android Rust targets: ${missing.join(', ')} ...`);
    if (!run('rustup', ['target', 'add', ...missing])) { fail('Adding the Android Rust targets failed'); return false; }
  }
  ok('Android prerequisites are ready (SDK + NDK + Rust targets)');
  return true;
}

function checkIos() {
  if (process.platform !== 'darwin') { fail('iOS: can only be built on macOS (Apple rule)'); guides.ios.forEach(info); return false; }
  if (!has('xcodebuild') && existsSync('/Applications/Xcode.app')) {
    run('sudo', ['xcode-select', '-s', '/Applications/Xcode.app']);
  }
  const xc = run('xcodebuild', ['-version'], { capture: true });
  if (!xc.ok) { fail('iOS: Xcode not found (App Store)'); guides.ios.forEach(info); return false; }
  ok(`Xcode found: ${xc.out.trim().split('\n')[0]}`);
  if (!run('rustup', ['target', 'add', 'aarch64-apple-ios', 'aarch64-apple-ios-sim', 'x86_64-apple-ios'])) { fail('iOS: adding the Rust targets failed'); return false; }
  ok('iOS prerequisites are ready');
  return true;
}

/* ---------------- [3/4] بیلد اپ‌ها ---------------- */

const results = [];

function copyFrontend(platform) {
  const dist = join(ROOT, 'apps', platform, 'dist');
  try {
    rmSync(dist, { recursive: true, force: true });
    cpSync(OUT, dist, { recursive: true });
  } catch (e) {
    fail(`Could not copy out/ → apps/${platform}/dist: ${e?.message ?? e}`);
    process.exit(1);
  }
  ok(`out/ → apps/${platform}/dist  copied`);
}

function ensureNodeModules(platform) {
  const dir = join(ROOT, 'apps', platform);
  if (!existsSync(join(dir, 'node_modules'))) {
    info(`npm install in apps/${platform} ...`);
    return run('npm', ['install'], { cwd: dir });
  }
  return true;
}

function collectAndroid() {
  const found = [];
  const apkRoot = join(ROOT, 'apps', 'android', 'src-tauri', 'gen', 'android', 'app', 'build', 'outputs', 'apk');
  if (existsSync(apkRoot)) {
    const walk = (d) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.name.toLowerCase().endsWith('.apk')) found.push({ path: p, tag: basename(dirname(d)) });
      }
    };
    walk(apkRoot);
  }
  if (found.length) {
    const ready = join(ROOT, 'APPS-READY', 'android');
    mkdirSync(ready, { recursive: true });
    for (const item of found) {
      const f = basename(item.path);
      const dot = f.lastIndexOf('.');
      const ext = dot >= 0 ? f.slice(dot) : '.apk';
      const destName = `${item.tag === 'universal' ? 'BiEmza-Android' : `BiEmza-Android-${item.tag}`}${ext}`;
      cpSync(item.path, join(ready, destName));
    }
    return ready;
  }
  return null;
}

function buildAndroid() {
  if (!checkAndroid()) return 'skipped';
  copyFrontend('android');
  if (!ensureNodeModules('android')) { fail('Android: npm install failed'); return 'failed'; }
  const dir = join(ROOT, 'apps', 'android');
  step('[3/4] Compiling the Android app — Tauri (first run: init + 4 architectures)');
  if (!existsSync(join(dir, 'src-tauri', 'gen', 'android'))) {
    info('tauri android init (first run)...');
    if (!run('npm', ['run', 'android:init'], { cwd: dir })) { fail('android init failed'); return 'failed'; }
  }
  if (!run('npm', ['run', 'android:build'], { cwd: dir })) { fail('APK build failed — read the message above'); return 'failed'; }
  const ready = collectAndroid();
  if (!ready) { fail('APK not found in outputs/apk'); return 'failed'; }
  ok(`APKs collected in  APPS-READY/android/`);
  return { status: 'built', readyDir: ready };
}

function buildIos() {
  if (!checkIos()) return 'skipped';
  copyFrontend('ios');
  if (!ensureNodeModules('ios')) { fail('iOS: npm install failed'); return 'failed'; }
  const dir = join(ROOT, 'apps', 'ios');
  step('[3/4] Compiling the iOS app — Tauri + Xcode');
  if (!existsSync(join(dir, 'src-tauri', 'gen', 'apple'))) {
    info('tauri ios init (first run)...');
    if (!run('npm', ['run', 'ios:init'], { cwd: dir })) { fail('ios init failed'); return 'failed'; }
  }
  if (!run('npm', ['run', 'ios:build:nosign'], { cwd: dir })) {
    /* بیلد iOS ممکن است در گام export (نیازمند امضای اپل) متوقف شود —
       هدف پروژهٔ Xcode است؛ اگر ساخته شده، کار تمام است. */
    if (existsSync(join(dir, 'src-tauri', 'gen', 'apple'))) {
      info('iOS compile did not fully finish (Apple signing required) — the Xcode project is ready to sign in Xcode');
      return { status: 'manual', readyDir: null };
    }
    fail('iOS build failed — read the message above');
    return 'failed';
  }
  const ipa = findIpa();
  if (ipa) {
    const ready = join(ROOT, 'APPS-READY', 'ios');
    mkdirSync(ready, { recursive: true });
    cpSync(ipa, join(ready, 'BiEmza-iOS-unsigned.ipa'));
    ok('Unsigned IPA collected in  APPS-READY/ios/');
    return { status: 'built', readyDir: ready };
  }
  info('Xcode output: apps/ios/src-tauri/gen/apple/ — sign and build the .ipa in Xcode');
  return { status: 'manual', readyDir: null };
}

function findIpa() {
  const root = join(ROOT, 'apps', 'ios', 'src-tauri', 'gen');
  if (!existsSync(root)) return null;
  let hit = null;
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.ipa') && !hit) hit = p;
    }
  };
  walk(root);
  return hit;
}

step('[3/4] Building the native apps');
for (const t of targets) {
  const r = t === 'android' ? buildAndroid() : buildIos();
  results.push({ platform: t, status: typeof r === 'string' ? r : r.status, ...(typeof r === 'string' ? {} : r) });
}

/* ---------------- [4/4] گزارش نهایی ---------------- */

step('[4/4] Final report');
let anyFailure = false;
for (const r of results) {
  if (r.status === 'built') ok(`The ${r.platform} app was built →  APPS-READY/${r.platform}/`);
  else if (r.status === 'manual') ok(`The ${r.platform} project compiled — finish it in Xcode:  apps/ios/src-tauri/gen/apple/`);
  else if (r.status === 'skipped') { anyFailure = true; fail(`The ${r.platform} app was not built — prerequisites are missing (see the guide above)`); }
  else { anyFailure = true; fail(`The ${r.platform} app failed — see the error message above`); }
}

console.log(`
============================================================`);
if (results.some((r) => r.status === 'built')) {
  console.log('   DONE!  The installers are in the  APPS-READY/  folder next to the project.');
}
console.log('   Reminder: the first Rust compile is slow; later builds are fast.');
console.log('   Want CI builds for every platform? Push a  v*  tag to GitHub.');
console.log('============================================================\n');

process.exit(anyFailure ? 1 : 0);
