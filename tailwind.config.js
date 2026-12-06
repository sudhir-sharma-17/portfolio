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
        background: '#EDF1F4',
        surface: {
          DEFAULT: '#F7F9FB',
          subtle: '#E9EEF2',
          elevated: '#E1E7EC',
        },
        border: {
          subtle: '#D9E1E8',
          DEFAULT: '#C9D3DC',
          strong: '#AEBCC8',
        },
        primary: {
          DEFAULT: '#1B2332',
          muted: '#475569',
          dim: '#64748B',
        },
        accent: {
          DEFAULT: '#1B2332',
          hover: '#2B364B',
          light: '#334155',
          subtle: 'rgba(27, 35, 50, 0.07)',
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
