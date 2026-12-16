/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      colors: {
        brand: { DEFAULT: 'rgb(var(--primary-rgb) / <alpha-value>)', accent: 'rgb(var(--accent-rgb) / <alpha-value>)' },
        ink: 'var(--text)',
        muted: 'var(--muted)',
      },
      keyframes: {
        pageIn: { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'none' } },
        toastIn: { from: { opacity: 0, transform: 'translateX(24px)' }, to: { opacity: 1, transform: 'none' } },
        modalIn: { from: { opacity: 0, transform: 'scale(.97) translateY(4px)' }, to: { opacity: 1, transform: 'none' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        pageIn: 'pageIn .25s ease-out both',
        toastIn: 'toastIn .25s ease-out both',
        modalIn: 'modalIn .18s ease-out both',
      },
    },
  },
  plugins: [],
};
