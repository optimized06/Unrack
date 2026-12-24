import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: { colors: { ink: 'var(--color-ink)', surface: 'var(--color-surface)', lime: 'var(--color-lime)', paper: 'var(--color-paper)', muted: 'var(--color-muted)' } } },
  plugins: []
} satisfies Config
