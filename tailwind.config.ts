import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F6F2',
        ink: '#151513',
        cobalt: '#2444ED',
        orange: '#FF4D2E',
        paper: '#FFFFFF',
        stone: '#E9E6DE',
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
