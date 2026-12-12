import type { Config } from 'tailwindcss'

const config: Config = {
  important: true,
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        outer: 'var(--bg-outer)',
        floor: 'var(--bg-floor)',
        board: 'var(--board-bg)',
        ink: {
          dark: 'var(--ink-dark)',
          muted: 'var(--ink-muted)',
          light: 'var(--ink-light)'
        },
        emeraldBrand: {
          DEFAULT: 'var(--emerald)',
          bright: 'var(--emerald-bright)'
        },
        borderDark: 'var(--border-dark)'
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)']
      }
    }
  },
  plugins: []
}

export default config
