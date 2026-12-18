/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: { extend: { colors: { flora: { green: '#81965F', dark: '#405B32', light: '#EAF1DF', cream: '#FAF9F6', pink: '#F3C9D0' } }, fontFamily: { sans: ['DM Sans', 'sans-serif'], serif: ['Playfair Display', 'serif'] } } },
  plugins: []
}