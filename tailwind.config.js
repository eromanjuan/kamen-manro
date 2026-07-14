/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts}'],
  theme: {
    extend: {
      colors: {
        // Deep galactic black → obsidian. The stage everything sits on.
        void: {
          900: '#03020699',
          950: '#030206',
          DEFAULT: '#05040b',
          800: '#08061033',
        },
        obsidian: {
          950: '#07060d',
          900: '#0b0914',
          800: '#12101d',
          700: '#1b1829',
          600: '#272338',
        },
        // Electric violet → neon purple. The rider's energy signature.
        violet: {
          core: '#e9d5ff',
          neon: '#c084fc',
          DEFAULT: '#a855f7',
          electric: '#8b5cf6',
          deep: '#6d28d9',
          abyss: '#3b1178',
        },
        // Metallic grays — the armor plating.
        steel: {
          100: '#e6e7ec',
          300: '#b4b7c4',
          500: '#7d8194',
          700: '#4a4d5e',
          900: '#2a2c38',
        },
        // Compound-eye red. Alerts only — never decoration.
        signal: '#ff2d55',
      },
      fontFamily: {
        display: ['"Chakra Petch"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        hud: ['"Share Tech Mono"', 'ui-monospace', 'monospace'],
        jp: ['"Noto Sans JP"', 'sans-serif'],
      },
      letterSpacing: {
        widest: '0.25em',
        insane: '0.5em',
      },
      boxShadow: {
        aura: '0 0 40px -8px rgba(168, 85, 247, 0.55)',
        'aura-lg': '0 0 90px -10px rgba(168, 85, 247, 0.65)',
        inset: 'inset 0 0 60px -20px rgba(168, 85, 247, 0.5)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        scan: 'scan 6s linear infinite',
        flicker: 'flicker 5s steps(1) infinite',
        drift: 'drift 22s ease-in-out infinite',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        flicker: {
          '0%, 92%, 96%, 100%': { opacity: '1' },
          '93%': { opacity: '0.35' },
          '95%': { opacity: '0.7' },
        },
        drift: {
          '0%, 100%': { transform: 'translate3d(0,0,0)' },
          '50%': { transform: 'translate3d(0,-14px,0)' },
        },
      },
    },
  },
  plugins: [],
};
