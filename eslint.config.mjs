import coreWebVitals from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';

const config = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'infinityfree-deploy/**',
      'static-site/.next/**',
      'static-site/out/**',
      'static-site/next-env.d.ts',
      'public/**',
      'data/**',
      'screenshots/**',
      'scripts/**',
      'next-env.d.ts',
      'tsconfig.tsbuildinfo'
    ]
  },
  ...coreWebVitals,
  ...typescript,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'react-hooks/exhaustive-deps': 'warn',
      'react-hooks/set-state-in-effect': 'off',
      '@next/next/no-location-assign-relative-destination': 'off',
      '@next/next/no-img-element': 'off'
    }
  }
];

export default config;
