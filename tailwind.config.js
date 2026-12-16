/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--color-bg) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        elevated: 'rgb(var(--color-elevated) / <alpha-value>)',
        line: 'rgb(var(--color-line) / <alpha-value>)',
        accent: 'rgb(var(--color-accent) / <alpha-value>)',
        accentSoft: 'rgb(var(--color-accent-soft) / <alpha-value>)',
        ink: 'rgb(var(--color-ink) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        danger: 'rgb(var(--color-danger) / <alpha-value>)',
        success: 'rgb(var(--color-success) / <alpha-value>)',
        heart: 'rgb(var(--color-heart) / <alpha-value>)',
      },
    },
  },
  plugins: [
    ({ addBase }) =>
      addBase({
        ':root': {
          '--color-bg': '11 11 18',
          '--color-surface': '21 21 31',
          '--color-elevated': '30 30 44',
          '--color-line': '42 42 60',
          '--color-accent': '139 92 246',
          '--color-accent-soft': '196 181 253',
          '--color-ink': '245 243 255',
          '--color-muted': '154 160 180',
          '--color-danger': '248 113 113',
          '--color-success': '52 211 153',
          '--color-heart': '244 114 182',
        },
      }),
  ],
};
