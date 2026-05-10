/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'mexico-green': '#0F9D58',
        'mexico-red': '#DB4437',
        'light-text': '#9CA3AF', // optional for your subtitle
      },
      boxShadow: {
        glow: '0 0 15px rgba(16, 185, 129, 0.6)',
      },
    },
  },
  plugins: [],
};
