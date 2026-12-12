/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0D1524', 2: '#16213A', 3: '#24314F' },
        paper: '#F5F7FA',
        line: { DEFAULT: '#E3E8EF', strong: '#CBD3DF' },
        muted: '#5A6478',
        sky: { DEFAULT: '#1FA8F0', 50: '#EAF7FE', 100: '#CDEDFD', 600: '#0E8BD0', 700: '#0B6FA8', 800: '#0A5884' },
        sun: { DEFAULT: '#FFCC33', 100: '#FFF4D1', 700: '#8A6400' },
        danger: { DEFAULT: '#C2341D', 50: '#FDF0EE' },
        ok: { DEFAULT: '#177A4B', 50: '#EAF7F0' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', '"Alexandria Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Figtree Variable"', '"IBM Plex Sans Arabic"', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 1px 2px rgba(13,21,36,0.04), 0 4px 16px -6px rgba(13,21,36,0.08)',
        lift: '0 2px 4px rgba(13,21,36,0.06), 0 18px 40px -16px rgba(13,21,36,0.28)',
      },
      borderRadius: { xl2: '14px' },
    },
  },
  plugins: [],
}
