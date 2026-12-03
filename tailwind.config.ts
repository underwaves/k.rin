import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        mint: {
          50: 'rgb(var(--mint-50-rgb) / <alpha-value>)',
          100: 'rgb(var(--mint-100-rgb) / <alpha-value>)',
          200: 'rgb(var(--mint-200-rgb) / <alpha-value>)',
          300: 'rgb(var(--mint-300-rgb) / <alpha-value>)',
        },
        emerald: {
          500: 'rgb(var(--emerald-500-rgb) / <alpha-value>)',
          600: 'rgb(var(--emerald-600-rgb) / <alpha-value>)',
          800: 'rgb(var(--emerald-800-rgb) / <alpha-value>)',
        },
        forest: {
          900: 'rgb(var(--forest-900-rgb) / <alpha-value>)',
          950: 'rgb(var(--forest-950-rgb) / <alpha-value>)',
        },
        'gold-glow': 'rgb(var(--gold-glow-rgb) / <alpha-value>)',
        blush: 'rgb(var(--blush-rgb) / <alpha-value>)',
        ink: 'rgb(var(--ink-rgb) / <alpha-value>)',
      },
      fontFamily: {
        brand: ['var(--font-brand)', 'var(--font-noto-serif-thai)', 'serif'],
        serif: ['var(--font-noto-serif-thai)', 'Georgia', 'serif'],
        sans: ['var(--font-ibm-plex-sans-thai)', 'system-ui', 'sans-serif'],
        jp: ['var(--font-zen-old-mincho)', 'serif'],
      },
      boxShadow: {
        'emerald-soft': '0 14px 38px -16px rgba(15, 92, 69, 0.22)',
        'emerald-hover': '0 22px 48px -14px rgba(15, 92, 69, 0.3)',
        'emerald-glow': '0 0 24px -4px rgba(47, 181, 132, 0.45)',
        'gold-glow': '0 0 22px -2px rgba(243, 230, 179, 0.75)',
      },
      borderRadius: {
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      animation: {
        'float-slow': 'floatSlow 7s ease-in-out infinite',
        'sway-gentle': 'swayGentle 6s ease-in-out infinite',
        'firefly': 'fireflyGlow 4.5s ease-in-out infinite',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        swayGentle: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
        fireflyGlow: {
          '0%, 100%': { opacity: '0.25', transform: 'scale(0.85)' },
          '50%': { opacity: '1', transform: 'scale(1.25)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
