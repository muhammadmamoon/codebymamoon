/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0A0A0B',
        surface: '#111114',
        raised: '#17171B',
        line: '#26262C',
        fg: '#EDEDED',
        muted: '#8B8B94',
        // Slightly lighter than muted, for small text that must pass AA on raised surfaces.
        soft: '#A6A6AE',
        red: {
          DEFAULT: '#FF2D2D',
          hover: '#FF4747',
          glow: 'rgba(255,45,45,0.35)',
          dim: '#3A1416',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['var(--font-text)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      maxWidth: {
        prose: '68ch',
      },
      transitionTimingFunction: {
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
        power3: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
      },
    },
  },
  plugins: [],
};
