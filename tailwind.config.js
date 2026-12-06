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
          DEFAULT: '#121214',
          subtle: '#17171A',
          elevated: '#1E1E22',
        },
        border: {
          subtle: '#222226',
          DEFAULT: '#2A2A30',
          strong: '#3A3A42',
        },
        primary: {
          DEFAULT: '#F4F4F5',
          muted: '#A1A1AA',
          dim: '#71717A',
        },
        accent: {
          DEFAULT: '#27272A',
          hover: '#3F3F46',
          light: '#D4D4D8',
          subtle: 'rgba(255, 255, 255, 0.08)',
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
