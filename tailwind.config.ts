import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Supabase-inspired dark palette
        bg:       '#0F1117',
        card:     '#1A1F2E',
        navy:     '#1E293B',
        slate:    '#334155',
        muted:    '#94A3B8',
        offwhite: '#F0F4F8',
        brand:    '#3ECF8E',
        'brand-dark':  '#26A870',
        'brand-light': '#A3F0CB',
        accent:   '#6366F1',
        amber:    '#F59E0B',
        danger:   '#EF4444',
        purple:   '#8B5CF6',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'brand-glow': 'radial-gradient(ellipse at top left, rgba(62,207,142,0.15) 0%, transparent 60%)',
        'accent-glow': 'radial-gradient(ellipse at bottom right, rgba(99,102,241,0.12) 0%, transparent 60%)',
      },
      boxShadow: {
        'brand': '0 0 0 1px rgba(62,207,142,0.3), 0 4px 24px rgba(62,207,142,0.1)',
        'card':  '0 1px 3px rgba(0,0,0,0.4), 0 8px 32px rgba(0,0,0,0.3)',
        'glow':  '0 0 40px rgba(62,207,142,0.2)',
      },
      animation: {
        'fade-in':    'fadeIn 0.4s ease forwards',
        'slide-up':   'slideUp 0.4s ease forwards',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'spin-slow':  'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp:   { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        pulseSoft: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.6' } },
      },
    },
  },
  plugins: [],
}

export default config
