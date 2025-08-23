/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        zen: {
          white: '#eeece2',    // Claude's soft off-white background
          black: '#3d3929',    // Claude's deep charcoal text
          orange: '#da7756',   // Claude's warm terra cotta primary
          ash: '#8b8471',     // Muted version of Claude's charcoal
          gray: '#f5f3ec',    // Lighter variant of Claude's background
        }
      },
      fontFamily: {
        sans: ['ui-serif', 'Georgia', 'Cambria', 'Times New Roman', 'Times', 'serif'],
        serif: ['ui-serif', 'Georgia', 'Cambria', 'Times New Roman', 'Times', 'serif'],
      },
      spacing: {
        'zen': '2rem',
      }
    },
  },
  plugins: [],
}
