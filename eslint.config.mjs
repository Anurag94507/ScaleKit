import coreWebVitals from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';

const config = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'cloudflare-deploy/**',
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
  },
  {
    // Shared static-export UI intentionally uses full-document anchor navigation.
    files: ['components/experience/XpFooter.tsx', 'components/site/Footer.tsx', 'components/v2/*.tsx'],
    rules: { '@next/next/no-html-link-for-pages': 'warn' }
  },
  {
    // Three.js mutates scene/camera objects in effect and animation-frame callbacks.
    files: ['components/experience/HeroStage.tsx', 'components/experience/LoopStage.tsx'],
    rules: { 'react-hooks/immutability': 'warn' }
  },
  {
    // Submission keys are generated only in the user-triggered submit handler.
    files: ['components/v2/ContactV2.tsx'],
    rules: { 'react-hooks/purity': 'warn' }
  }
];

export default config;
