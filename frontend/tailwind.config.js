/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        tahoe: {
          bg:      '#07080f',
          blue:    '#2997ff',
          green:   '#30d158',
          red:     '#ff453a',
          orange:  '#ff9f0a',
          purple:  '#bf5af2',
          pink:    '#ff375f',
          teal:    '#5ac8fa',
          text:    'rgba(255,255,255,0.92)',
          text2:   'rgba(255,255,255,0.55)',
          text3:   'rgba(255,255,255,0.28)',
          sep:     'rgba(255,255,255,0.1)',
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', 'sans-serif'],
        mono: ['SF Mono', 'ui-monospace', 'Menlo', 'monospace'],
      },
      borderRadius: {
        'glass':    '20px',
        'glass-lg': '28px',
        'glass-xl': '36px',
      },
      animation: {
        'fade-in':  'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.35s cubic-bezier(0.32,0.72,0,1)',
        'orb':      'orbFloat 20s ease-in-out infinite',
        'pulse-live': 'pulseLive 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: '0' },                             to: { opacity: '1' } },
        slideUp:   { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        orbFloat:  { '0%,100%': { transform: 'translate(0,0) scale(1)' }, '33%': { transform: 'translate(2%,3%) scale(1.05)' }, '66%': { transform: 'translate(-2%,-2%) scale(0.97)' } },
        pulseLive: { '0%,100%': { opacity: '1', transform: 'scale(1)' }, '50%': { opacity: '0.4', transform: 'scale(0.85)' } },
      },
    },
  },
  plugins: [],
}
