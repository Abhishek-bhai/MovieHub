/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        netflix: {
          red: '#E50914',
          dark: '#141414',
          gray: '#808080',
          light: '#e5e5e5',
        },
        card: 'rgba(255,255,255,0.04)',
        'card-hover': 'rgba(255,255,255,0.08)',
        input: 'rgba(255,255,255,0.06)',
        'input-hover': 'rgba(255,255,255,0.1)',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
