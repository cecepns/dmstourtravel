/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        emerald: {
          950: "#022c22",
        },
        gold: {
          50: "#fdfaf0",
          100: "#f9f1d4",
          200: "#f2e0a5",
          300: "#e9ca6d",
          400: "#dfb13c",
          500: "#d49b27",
          600: "#b87d1c",
          700: "#935c19",
        },
      },
      fontFamily: {
        sans: ["Poppins", "system-ui", "sans-serif"],
        serif: ["Poppins", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
