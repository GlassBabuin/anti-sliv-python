/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          base: 'rgb(var(--bg-base-rgb) / <alpha-value>)',
          elevated: 'rgb(var(--bg-elevated-rgb) / <alpha-value>)',
          floating: 'rgb(var(--bg-floating-rgb) / <alpha-value>)',
          active: 'rgb(var(--bg-active-rgb) / <alpha-value>)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          tertiary: 'var(--text-tertiary)',
          inverse: 'var(--text-inverse)',
        },
        border: {
          default: 'var(--border-default)',
          strong: 'var(--border-strong)',
          accent: 'var(--accent)',
        },
        accent: {
          DEFAULT: 'rgb(var(--accent-rgb) / <alpha-value>)',
          hover: 'var(--accent-hover)',
          active: 'var(--accent-active)',
          subtle: 'var(--accent-subtle)',
          glow: 'var(--accent-glow)',
        },
        success: 'rgb(var(--success-rgb) / <alpha-value>)',
        warning: 'rgb(var(--warning-rgb) / <alpha-value>)',
        error: 'rgb(var(--error-rgb) / <alpha-value>)',
        info: 'rgb(var(--info-rgb) / <alpha-value>)',
        score: {
          perfect: 'var(--score-perfect)',
          good: 'var(--score-good)',
          warning: 'var(--score-warning)',
          bad: 'var(--score-bad)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        display: ['64px', { lineHeight: '1.05', letterSpacing: '-0.03em', fontWeight: '800' }],
        h1: ['40px', { lineHeight: '1.1', letterSpacing: '-0.025em', fontWeight: '700' }],
        h2: ['28px', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '600' }],
        h3: ['20px', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '600' }],
        h4: ['16px', { lineHeight: '1.4', letterSpacing: '0', fontWeight: '600' }],
        body: ['15px', { lineHeight: '1.65', letterSpacing: '0', fontWeight: '400' }],
        small: ['13px', { lineHeight: '1.5', letterSpacing: '0.01em', fontWeight: '400' }],
        mono: ['13px', { lineHeight: '1.5', letterSpacing: '-0.01em', fontWeight: '500' }],
      },
      spacing: {
        1: '4px', 2: '8px', 3: '12px', 4: '16px', 5: '20px', 6: '24px',
        8: '32px', 10: '40px', 12: '48px', 16: '64px', 20: '80px', 24: '96px',
      },
      borderRadius: {
        sm: '6px', md: '8px', lg: '10px', xl: '12px', '2xl': '16px', full: '9999px',
      },
      backgroundImage: {
        'gradient-hero': 'var(--gradient-hero)',
        'gradient-accent': 'var(--gradient-accent)',
        'gradient-subtle': 'var(--gradient-subtle)',
      },
      boxShadow: {
        glow: 'var(--shadow-glow)',
        xl: 'var(--shadow-xl)',
        lg: 'var(--shadow-lg)',
        md: 'var(--shadow-md)',
        sm: 'var(--shadow-sm)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        scoreCount: {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.5s infinite',
        scoreCount: 'scoreCount 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        fadeInUp: 'fadeInUp 0.4s ease forwards',
        slideInRight: 'slideInRight 0.3s ease forwards',
        slideUp: 'slideUp 0.3s ease forwards',
      },
    },
  },
  plugins: [],
}