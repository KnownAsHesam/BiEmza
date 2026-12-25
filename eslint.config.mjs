/* BiEmza — ESLint 9 (flat config) با تنظیمات رسمی Next.js 16 */
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    'node_modules/**',
    'out/**',
    '.next/**',
    'apps/**/dist/**',
    'apps/**/gen/**',
    'apps/**/target/**',
    'apps/landing/**',
    'APPS-READY/**',
  ]),
  {
    /* قواعد سخت‌گیرانهٔ جدید react-hooks (v6) روی الگوهای قدیمیِ موجود هشدار می‌دهند —
       طراحی و منطق اپ دست‌نخورده می‌ماند؛ این‌ها warning هستند نه error */
    rules: {
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/immutability': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
]);

export default eslintConfig;
