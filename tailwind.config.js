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
          DEFAULT: '#111111',
          subtle: '#151515',
          elevated: '#1A1A1A',
        },
        border: {
          subtle: '#222222',
          DEFAULT: '#262626',
          strong: '#333333',
        },
        primary: {
          DEFAULT: '#F5F5F5',
          muted: '#A1A1AA',
          dim: '#71717A',
        },
        accent: {
          DEFAULT: '#6366F1', // Indigo / violet
          hover: '#4F46E5',
          light: '#818CF8',
          subtle: 'rgba(99, 102, 241, 0.12)',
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
