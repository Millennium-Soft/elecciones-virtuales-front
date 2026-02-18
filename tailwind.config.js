/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'm-dark': '#192A40',
        'm-blue': '#1C618C',
        'm-light': '#F2F2F2',
        primary: "#D91E1E", // Mantener el rojo del logo de Stitch
      },
      fontFamily: {
        display: ["Outfit", "Inter", "sans-serif"],
        body: ["Inter", "Open Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
}
