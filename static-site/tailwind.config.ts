import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    '../components/**/*.{ts,tsx}',
    '../lib/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#F5F3EE',
        ink: '#141414',
        cobalt: '#303CE9',
        orange: '#F13D32',
        paper: '#FFFFFF',
        stone: '#E3E0D9',
        mist: '#E8EAFF'
      },
      fontFamily: {
        sans: ['var(--font-body)', 'Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Plus Jakarta Sans', 'Manrope', 'ui-sans-serif', 'sans-serif']
      },
      screens: {
        xs: '420px',
        '3xl': '1800px'
      }
    }
  },
  plugins: []
};

export default config;
