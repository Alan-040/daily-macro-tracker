/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        emeraldDeep: '#123C32',
        softOffwhite: '#F5F7F2',
        electricLime: '#C6FF4D',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'glow-lime': '0 0 24px -4px rgba(198, 255, 77, 0.35)',
        'panel': '0 10px 30px -10px rgba(0, 0, 0, 0.35)',
      }
    },
  },
  plugins: [],
}
