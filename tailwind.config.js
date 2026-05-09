/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Cyber-Neural palette
        cyber: {
          bg:      '#050A0F',
          surface: '#0A1420',
          card:    '#0D1A28',
          border:  '#0E2A40',
        },
        emerald: {
          400: '#34D399',
          500: '#10B981',
        },
        cyan: {
          400: '#22D3EE',
          500: '#06B6D4',
        },
        anchor: {
          organic:   '#1D9E75',
          machine:   '#378ADD',
          relic:     '#BA7517',
          nebula:    '#7F77DD',
        },
      },
      fontFamily: {
        mono: ['"Space Mono"', 'monospace'],
        sans: ['Syne', 'sans-serif'],
      },
      animation: {
        'pulse-slow':  'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'spin-slow':   'spin 8s linear infinite',
        'grid-scroll': 'gridScroll 20s linear infinite',
        'scan':        'scan 6s ease-in-out infinite',
      },
      keyframes: {
        gridScroll: {
          '0%':   { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '40px 40px' },
        },
        scan: {
          '0%,100%': { top: '0', opacity: '0' },
          '10%':     { opacity: '0.4' },
          '90%':     { opacity: '0.4' },
          '50%':     { top: '100%' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'neon-blue':    '0 0 20px rgba(0,200,255,0.4), 0 0 40px rgba(0,200,255,0.15)',
        'neon-emerald': '0 0 20px rgba(29,158,117,0.4)',
        'neon-purple':  '0 0 20px rgba(127,119,221,0.4)',
        'glass':        'inset 0 0 30px rgba(0,200,255,0.02)',
      },
    },
  },
  plugins: [],
}
