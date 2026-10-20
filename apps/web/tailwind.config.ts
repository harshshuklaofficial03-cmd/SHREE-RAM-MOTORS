import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          navy: {
            50: '#EEF1F6',
            100: '#D5DBE7',
            200: '#ABB7CF',
            300: '#8193B7',
            400: '#576F9F',
            500: '#1B2A4A',
            600: '#162240',
            700: '#111A35',
            800: '#0C122A',
            900: '#070B1F',
          },
          orange: {
            50: '#FFF4ED',
            100: '#FFE4D1',
            200: '#FFC9A3',
            300: '#FFAD75',
            400: '#FF9247',
            500: '#E8701A',
            600: '#C45E15',
            700: '#A04C10',
            800: '#7C3A0B',
            900: '#582806',
          },
          surface: '#FFFFFF',
          background: '#F8F9FB',
          border: '#E2E6EE',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
