/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: v('bg'), surface: v('surface'), sunken: v('sunken'),
        ink: v('ink'), muted: v('muted'), faint: v('faint'), line: v('line'),
        navy: { DEFAULT: v('navy'), soft: v('navy-soft'), ink: v('navy-ink') },
        gold: v('gold'),
        good: v('good'), warn: v('warn'), bad: v('bad'),
      },
      fontFamily: {
        display: ['"Source Serif 4"', 'Georgia', '"Noto Serif Bengali"', 'serif'],
        sans: ['"IBM Plex Sans"', '"Noto Sans Bengali"', 'system-ui', 'sans-serif'],
        bn: ['"Noto Sans Bengali"', '"IBM Plex Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { card: '10px' },
      boxShadow: { card: '0 1px 2px rgb(var(--shadow) / 0.06), 0 1px 1px rgb(var(--shadow) / 0.04)' },
    },
  },
  plugins: [],
}
