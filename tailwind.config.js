/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1B2430',
        mute: '#5A6472',
        cream: '#FAF8F4',
        paper: '#FFFFFF',
        teal: {
          DEFAULT: '#0F766E',
          soft: '#E6F4F1',
          dark: '#115E59',
        },
        danger: '#B91C1C',
        warn: '#B45309',
        ok: '#15803D',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,.04), 0 4px 16px rgba(16,24,40,.06)',
        lift: '0 8px 28px rgba(16,24,40,.10)',
      },
      borderRadius: { xl2: '1.25rem' },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};