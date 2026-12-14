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
        bg: {
          primary: '#070B14',
          secondary: '#0D1321',
          card: '#111827',
          cardHover: '#172238',
          overlay: 'rgba(7, 11, 20, 0.85)',
        },
        accent: {
          blue: '#3B82F6',
          cyan: '#22D3EE',
          blueHover: '#2563EB',
          cyanHover: '#06B6D4',
        },
        status: {
          success: '#10B981',
          warning: '#F59E0B',
          error: '#EF4444',
          info: '#3B82F6',
        },
        text: {
          primary: '#F8FAFC',
          secondary: '#94A3B8',
          muted: '#64748B',
        },
        border: {
          DEFAULT: '#1E293B',
          bright: '#334155',
          active: '#3B82F6',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'hud': '0 0 20px rgba(59, 130, 246, 0.15)',
        'hud-cyan': '0 0 20px rgba(34, 211, 238, 0.2)',
        'glow-sm': '0 0 10px rgba(59, 130, 246, 0.25)',
        'glow-md': '0 0 25px rgba(34, 211, 238, 0.3)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scanline': 'scanline 8s linear infinite',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(1000%)' },
        }
      }
    },
  },
  plugins: [],
}
