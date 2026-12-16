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
        dark: {
          950: '#06090e',
          900: '#0b0f17',
          850: '#111726',
          800: '#161f33',
          700: '#1e293b',
          600: '#334155'
        },
        macro: {
          calories: '#f59e0b', // warm amber / gold
          protein: '#ec4899', // bright rose / pink
          carbs: '#38bdf8', // bright cyan / sky
          fat: '#eab308', // amber / gold
          success: '#10b981', // vibrant emerald
          over: '#ef4444' // red warning
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'glow-green': '0 0 25px -5px rgba(16, 185, 129, 0.3)',
        'glow-amber': '0 0 25px -5px rgba(245, 158, 11, 0.3)',
        'glow-rose': '0 0 25px -5px rgba(236, 72, 153, 0.3)',
        'glow-sky': '0 0 25px -5px rgba(56, 189, 248, 0.3)',
      }
    },
  },
  plugins: [],
}
