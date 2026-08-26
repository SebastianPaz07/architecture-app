/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        wood: {
          oak: '#C19A6B',
          pine: '#E8D4B8',
          walnut: '#5D432C',
          mdf: '#F5F5F5',
          melamine: '#9CA3AF',
        },
      },
    },
  },
  plugins: [],
}
