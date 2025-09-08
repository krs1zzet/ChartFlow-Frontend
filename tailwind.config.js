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
  plugins: [
    function ({ addUtilities }) {
      addUtilities({
        '.border-dashed-wide': {
          'border-style': 'dashed',
          'border-width': '2px',
          'border-image': 'repeating-linear-gradient(to right, #9ca3af 0, #9ca3af 8px, transparent 8px, transparent 20px) 1',
        },
      });
    }
  ]
  
}

