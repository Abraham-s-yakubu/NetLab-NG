/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // The whole palette: one brand hue and its shades, and quiet neutrals.
      colors: {
        brand: { DEFAULT: '#0f766e', dark: '#115e59', tint: '#e6f2f0' },
        page: '#f6f8f7',
        line: '#dfe5e3',
        edge: '#c3cfcc',
        ink: '#16211f',
        muted: '#4a5956'
      },
      borderRadius: {
        control: '0.625rem',
        panel: '0.875rem'
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)']
      }
    }
  },
  plugins: []
};
