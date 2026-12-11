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
        background: '#0A0A0A',
        surface: {
          DEFAULT: '#141418',
          subtle: '#1A1A20',
          elevated: '#222229',
        },
        border: {
          subtle: '#2E2E36',
          DEFAULT: '#383842',
          strong: '#4C4C58',
        },
        primary: {
          DEFAULT: '#F4F4F5',
          muted: '#C4C4CC',
          dim: '#9898A4',
        },
        accent: {
          DEFAULT: '#27272A',
          hover: '#3F3F46',
          light: '#E4E4E7',
          subtle: 'rgba(255, 255, 255, 0.1)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Menlo', 'monospace'],
      },
      letterSpacing: {
        widest: '0.2em',
        tightest: '-0.03em',
      },
      animation: {
        'pulse-subtle': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}
