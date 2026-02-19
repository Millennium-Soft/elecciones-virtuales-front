/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'inst-red': '#D91E1E',
        'inst-yellow': '#FFD600',
        'inst-blue': '#1C618C',
        'inst-green': '#00843D',
        'm-dark': '#0F172A',
        primary: "#D91E1E", 
      },
      fontFamily: {
        display: ["Outfit", "Inter", "sans-serif"],
        body: ["Inter", "Open Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
}
