/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f6f2ff', 100: '#ede5ff', 200: '#dccdff', 300: '#c2a8ff', 400: '#a47bff',
          500: '#8b52f5', 600: '#7434e0', 700: '#6026bf', 800: '#4f2399', 900: '#2e1065',
        },
        lavender: { 50: '#faf8ff', 100: '#f3eeff', 200: '#e8dfff' },
        ink: { 900: '#1e1236', 700: '#3b2d5c', 500: '#6b5f86', 400: '#8b80a3', 300: '#b4abc8' },
      },
      boxShadow: {
        soft: '0 12px 32px -14px rgba(96, 38, 191, 0.28)',
        lift: '0 20px 44px -16px rgba(96, 38, 191, 0.38)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(14px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        ring: { '0%': { transform: 'scale(.9)', opacity: 0.7 }, '100%': { transform: 'scale(1.9)', opacity: 0 } },
        slideIn: { '0%': { opacity: 0, transform: 'translateX(24px)' }, '100%': { opacity: 1, transform: 'translateX(0)' } },
      },
      animation: {
        'fade-up': 'fadeUp .5s ease-out both',
        float: 'float 6s ease-in-out infinite',
        ring: 'ring 1.8s ease-out infinite',
        'slide-in': 'slideIn .3s ease-out both',
      },
    },
  },
  plugins: [],
}
