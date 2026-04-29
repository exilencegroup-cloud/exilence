/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './sections/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  safelist: [
    // Gradient classes used dynamically in Projects and StickyStory
    'from-violet-500/20',
    'to-purple-600/20',
    'from-blue-500/20',
    'to-cyan-600/20',
    'from-emerald-500/20',
    'to-teal-600/20',
    'from-orange-500/20',
    'to-red-600/20',
    'from-violet-500/10',
    'to-purple-600/10',
    'from-blue-500/10',
    'to-cyan-600/10',
    'from-emerald-500/10',
    'to-teal-600/10',
    'from-orange-500/10',
    'to-red-600/10',
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#0B0B0C',
        'bg-secondary': '#111111',
        'text-primary': '#FFFFFF',
        'text-secondary': '#A1A1AA',
        'border-subtle': 'rgba(255, 255, 255, 0.08)',
        'accent': '#FFFFFF',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
