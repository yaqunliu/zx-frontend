/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "primary-blue": "#2E7CF6",
        "primary-blue-light": "#4A90FF",
        "primary-blue-dark": "#1E5FCC",
        "secondary-orange": "#FFA726",
        "secondary-orange-light": "#FFB74D",
      },
    },
  },
  plugins: [],
};
