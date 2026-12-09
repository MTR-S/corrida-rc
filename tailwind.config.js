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
        // Paleta Oficial: Asphalt & Racing Ember (Opção 2)
        asphalt: {
          950: '#0C0A09',
        },
        surface: {
          900: '#1C1917',
          800: '#292524',
          700: '#44403C',
        },
        ember: {
          600: '#EA580C',
          500: '#F97316',
        },
        cobalt: {
          600: '#0284C7',
        },
        telemetry: {
          optimal: '#16A34A',
          warning: '#EAB308',
          danger: '#DC2626',
        },
        ink: {
          50: '#FAFAF9',
          400: '#A8A29E',
          500: '#78716C',
        },
        pit: {
          dark: '#0C0A09',
          card: '#1C1917',
          border: '#44403C',
          accent: '#EA580C',
        },
        bleachers: {
          light: '#FAFAF9',
          card: '#ffffff',
          border: '#e7e5e4',
          accent: '#EA580C',
        }
      }
    },
  },
  plugins: [],
}
