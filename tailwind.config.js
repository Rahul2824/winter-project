/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        frost: {
          50: '#f4fafe',
          100: '#e7f3fb',
          200: '#cfe7f5',
          300: '#a8d5ec',
          400: '#6fbadd',
          500: '#3f9ec7',
          600: '#2c86ae',
          700: '#276d8d',
          800: '#265d75',
          900: '#254e61',
        },
        ice: {
          50: '#f2f9fd',
          100: '#e3f1f8',
          200: '#c5e2f0',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 6px 24px -6px rgba(2, 60, 100, 0.12)',
      },
    },
  },
  plugins: [],
}
