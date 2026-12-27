
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/.next/**',
      '**/out/**',
      '**/playwright-report/**',
      '**/test-results/**',
      '**/blob-report/**',
      '**/coverage/**',
      '**/dist/**',
      '**/build/**',
      '**/reports/**',
      '**/.turbo/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
);
