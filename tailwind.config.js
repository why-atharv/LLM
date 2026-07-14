/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { display: ['Inter', 'ui-sans-serif', 'system-ui'] },
      boxShadow: {
        neon: '0 0 24px rgba(244, 114, 182, .45), inset 0 0 30px rgba(59, 130, 246, .12)',
        blueGlow: '0 0 36px rgba(56,189,248,.38)',
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        pulseGlow: 'pulseGlow 2.4s ease-in-out infinite',
        waveform: 'waveform 1s ease-in-out infinite',
        blink: 'blink 1s steps(2,end) infinite',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } },
        pulseGlow: { '0%,100%': { opacity: '.68', filter: 'blur(0px)' }, '50%': { opacity: '1', filter: 'blur(1px)' } },
        waveform: { '0%,100%': { transform: 'scaleY(.4)' }, '50%': { transform: 'scaleY(1)' } },
        blink: { '0%,45%': { opacity: '1' }, '46%,100%': { opacity: '0' } },
      },
    },
  },
  plugins: [],
};
