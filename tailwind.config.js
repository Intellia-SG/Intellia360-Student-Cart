/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'Nunito', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        display: ['"Fredoka One"', 'Nunito', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'Inter', 'Nunito', 'sans-serif'],
      },
      colors: {
        wonder: '#c084fc',
        story: '#fb923c',
        simulate: '#38bdf8',
        play: '#4ade80',
        reflect: '#818cf8',
        gold: '#facc15',
      }
    },
  },
  plugins: [],
}
