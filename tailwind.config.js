/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,html}',
  ],
  theme: {
    extend: {
      colors: {
        sunakko: {
          pink: '#FF69B4',
          'pink-light': '#FFB6C1',
          'pink-dark': '#E0559A',
          cream: '#FFF8F0',
          mint: '#77DD77',
          coral: '#FF7F7F',
        },
        primary: {
          50: '#FFF0F7',
          100: '#FFE0F0',
          200: '#FFB6D9',
          300: '#FF8DC2',
          400: '#FF69B4',
          500: '#FF69B4',
          600: '#E0559A',
          700: '#C04180',
          800: '#A02D66',
          900: '#801A4C',
        },
        secondary: {
          50: '#F0FFF0',
          100: '#E0FFE0',
          200: '#B6FFB6',
          300: '#8DFF8D',
          400: '#77DD77',
          500: '#55BB55',
          600: '#339933',
          700: '#117711',
          800: '#005500',
          900: '#003300',
        },
      },
      fontFamily: {
        sans: ['Quicksand', 'system-ui', 'sans-serif'],
        display: ['Orbitron', 'sans-serif'],
        kawaii: ['"Quicksand"', 'sans-serif'],
      },
      borderRadius: {
        'bubble': '1.5rem',
        'bubble-lg': '2rem',
        'bubble-xl': '3rem',
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'bounce-gentle': 'bounce-gentle 2s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'bounce-gentle': {
          '0%, 100%': { transform: 'translateY(0) scale(1)' },
          '50%': { transform: 'translateY(-5px) scale(1.02)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
      },
    },
  },
  plugins: [],
};
