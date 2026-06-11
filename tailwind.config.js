/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        navy: {
          50: '#E8EDF4',
          100: '#C5D0E3',
          200: '#8FA3C8',
          300: '#5976AD',
          400: '#3D5A8A',
          500: '#1B3A5C',
          600: '#162F4A',
          700: '#112438',
          800: '#0C1926',
          900: '#070E14',
        },
        gold: {
          50: '#FBF6EA',
          100: '#F5E9CC',
          200: '#ECD399',
          300: '#E3BD66',
          400: '#D9A833',
          500: '#C8A45C',
          600: '#A8873D',
          700: '#7F632D',
          800: '#564420',
          900: '#2D2210',
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', 'serif'],
        sans: ['"Noto Sans SC"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
