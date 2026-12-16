/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: '#0B0B12',
        surface: '#15151F',
        elevated: '#1E1E2C',
        line: '#2A2A3C',
        accent: '#8B5CF6',
        accentSoft: '#C4B5FD',
        ink: '#F5F3FF',
        muted: '#9AA0B4',
        danger: '#F87171',
        success: '#34D399',
      },
    },
  },
  plugins: [],
};
