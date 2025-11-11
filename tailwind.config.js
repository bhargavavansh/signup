/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        wyzard: {
          blue: '#3056D3',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 20px 50px -20px rgba(48, 86, 211, 0.35)',
      },
      keyframes: {
        toastIn: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(48, 86, 211, 0.4)' },
          '50%': { boxShadow: '0 0 0 10px rgba(48, 86, 211, 0)' },
        },
      },
      animation: {
        toastIn: 'toastIn 240ms ease-out forwards',
        pulseGlow: 'pulseGlow 2s infinite',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};

