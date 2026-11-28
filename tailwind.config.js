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
        // Cinzel is the typeface of the academy logo — the display face
        // for headings and the wordmark across the whole site.
        display: ['Cinzel', 'Georgia', 'serif'],
        sans: ['Inter', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
        arabic: ['Amiri', 'serif'],
        quran: ['Amiri Quran', 'serif'],
        scheherazade: ['Scheherazade New', 'serif'],
      },
      colors: {
        // Navy from the Mohammadi Academy logo & Facebook banner (#0C0D30).
        primary: {
          50: '#eef0f8',
          100: '#dde0f0',
          200: '#bcc2dd',
          300: '#929cc6',
          400: '#67719f',
          500: '#3d4778',
          600: '#232c55',
          700: '#141a3d',
          800: '#0c0d30',
          900: '#07081f',
        },
        // Gold from the Mohammadi Academy logo & Facebook banner (#C9A26B).
        accent: {
          50: '#faf6ec',
          100: '#f4ead0',
          200: '#ead9a8',
          300: '#dec27e',
          400: '#d2ad63',
          500: '#c9a26b',
          600: '#a9854f',
          700: '#87693e',
          800: '#6a5230',
          900: '#4e3c22',
        },
      },
    },
  },
  plugins: [],
}
