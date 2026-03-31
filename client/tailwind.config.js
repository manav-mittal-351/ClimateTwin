/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'climate-bg': '#030712',
        'climate-card': 'rgba(17, 24, 39, 0.7)',
        'climate-border': 'rgba(255, 255, 255, 0.08)',
        'climate-accent': '#3b82f6',
        'climate-text': '#f9fafb',
        'climate-muted': '#9ca3af',
        'glass-bg': 'rgba(255, 255, 255, 0.03)',
        'glass-border': 'rgba(255, 255, 255, 0.1)',
      },
      borderRadius: {
        '4xl': '2.5rem',
      },
      fontFamily: {
        'sans': ['Outfit', 'sans-serif'],
        'mono': ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
