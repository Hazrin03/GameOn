import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#2e1065',
        },
        gray: {
          50: '#f5f7fa',
          100: '#e6eaf2',
          200: '#cbd2de',
          300: '#9da6b5',
          400: '#768095',
          500: '#555e70',
          600: '#3a4150',
          700: '#242936',
          800: '#151a23',
          900: '#0b0e14',
          950: '#050505',
        },
        gaming: {
          background: '#0b0e14',
          card: '#1b1f2b',
          accent: '#00ff94',
          secondary: '#00d4ff',
        }
      },
    },
  },
  plugins: [],
} // Rebuild trigger
export default config

