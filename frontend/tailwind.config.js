/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        royal: '#0B2545',       // Deep Navy
        glacier: '#EEF4F8',     // Ice Off-white
        'slate-blue': '#134074', // Slate Blue
      }
    },
  },
  plugins: [],
}