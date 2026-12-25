import type { Config } from 'tailwindcss';

/* BiEmza — Tailwind CSS 4
   موتور یوتیلیتی‌ها از src/styles/tw-import.css لود می‌شود (بدون preflight؛
   ریستِ مخصوص پروژه در base.css است) و طراحی اصلی دست‌نخورده با CSS کاستوم است.
   Tailwind 4 خودش محتوا را اسکن می‌کند؛ این فایل فقط برای سازگاری ابزارهاست. */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
