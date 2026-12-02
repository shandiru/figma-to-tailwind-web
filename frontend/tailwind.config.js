export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'], mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'] },
      colors: {
        ink: '#171717', paper: '#e7e2d8', accent: { DEFAULT: '#ef493c', dark: '#b92725' },
        slate: { 50: '#f5f1e8', 100: '#e7e2d8', 200: '#d4cbbf', 300: '#b6ad9f', 400: '#8b8175', 500: '#6e655c', 600: '#514940', 700: '#39322b', 800: '#241a12', 900: '#171717', 950: '#11100f' },
        violet: { 50: '#f8e9e5', 100: '#f3d1c9', 200: '#f0b2a5', 300: '#ef8b78', 400: '#ef6654', 500: '#ef493c', 600: '#ef493c', 700: '#c6372f', 800: '#a82b25', 900: '#81221d', 950: '#531713' },
      },
    },
  },
  plugins: [],
};
