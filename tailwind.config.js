/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./privacy.html', './index.html', './js/**/*.js'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'] },
      colors: {
        // Values live in src/input.css, so light and dark themes share the same class names
        brand:  'rgb(var(--brand) / <alpha-value>)',
        fill:   'rgb(var(--fill) / <alpha-value>)',
        tint:   'rgb(var(--tint) / <alpha-value>)',
        ink:    'rgb(var(--ink) / <alpha-value>)',
        muted:  'rgb(var(--muted) / <alpha-value>)',
        line:   'rgb(var(--line) / <alpha-value>)',
        page:   'rgb(var(--page) / <alpha-value>)',
        card:   'rgb(var(--card) / <alpha-value>)',
        star:   '#f59e0b'
      },
      boxShadow: { card: '0 6px 18px rgb(15 23 42 / 0.08)' }
    }
  }
};
