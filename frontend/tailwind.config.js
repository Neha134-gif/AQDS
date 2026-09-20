/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        primary: "#6C4FD2",
        primaryDark: "#3E2A78",
        secondary: "#1FA9A3",
        reject: "#C24A4A",
        bgLight: "#FAFAFC",
        cardBg: "#F4F2FB",
        navy: "#1F2340",
      },
    },
  },

  plugins: [],
};