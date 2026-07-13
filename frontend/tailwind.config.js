/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        green: {
          brand: '#16a34a',
          deep:   '#15803d',
          light:  '#22c55e',
          surface:'#f0fdf4',
        },
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        md: '10px',
        lg: '14px',
        xl: '18px',
        '2xl': '24px',
      },
      boxShadow: {
        sm:   '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        md:   '0 4px 10px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)',
        lg:   '0 10px 20px rgba(0,0,0,0.1), 0 4px 8px rgba(0,0,0,0.05)',
        xl:   '0 20px 32px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.06)',
        'green-sm': '0 2px 8px rgba(22,163,74,0.2)',
        'green':    '0 4px 14px rgba(22,163,74,0.25)',
        'green-lg': '0 8px 24px rgba(22,163,74,0.3)',
      },
      transitionTimingFunction: {
        'out-quart': 'cubic-bezier(0.25, 1, 0.5, 1)',
      },
      transitionDuration: {
        DEFAULT: '150ms',
      },
    },
  },
  plugins: [],
};
