/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors:{
        'navbarPurple' : '#F3F1F8',
        'buttonBlue' : '#4A3AFF',
        'buttonIndigo' : '#897FFF',
        'text-form' : '#424242',
        'heroTextLight' : '#6F6C8F'
        
      },
      fontFamily:{
        'custom-inter':['Inter', 'sans-serif']
      }
    },
  },
  plugins: [],
}

