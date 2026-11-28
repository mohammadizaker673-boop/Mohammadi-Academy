/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./App.tsx",
  ],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        // "Modern Sacred Precision" — Playfair Display is the display face
        // for headings and the wordmark. (Cinzel lives on only inside the
        // logo SVG itself — see public/academy-logo.svg.)
        display: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        arabic: ['Amiri', 'serif'],
        vazir: ['Vazirmatn', 'sans-serif'],
        quran: ['Amiri Quran', 'serif'],
        scheherazade: ['Scheherazade New', 'serif'],
      },
      colors: {
        // Emerald from the "Modern Sacred Precision" brief (#0E745E).
        primary: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#0E745E',
          600: '#0A5948',
          700: '#085C46',
          800: '#064E3B',
          900: '#022C22',
        },
        // Molten Gold from the brief (#C89B3C).
        accent: {
          50: '#FBF7EC',
          100: '#F7EFD2',
          200: '#F1E2AC',
          300: '#E5B85B',
          400: '#D9A93F',
          500: '#C89B3C',
          600: '#A87E2C',
          700: '#87631F',
          800: '#6B4D18',
          900: '#4E3A12',
        },
        ivory: '#FAF8F3',
        obsidian: {
          DEFAULT: '#071A16',
          800: '#0D2620',
        },
      },
    },
  },
  plugins: [],
}
