/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: '#245A43',
        mint: '#DDEFE2',
        sage: '#A9CDB4',
        canvas: '#F4F8F3',
      },
      boxShadow: {
        soft: '0 12px 34px rgba(31, 72, 52, 0.07)',
      },
    },
  },
  plugins: [],
}
