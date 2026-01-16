/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#050510",
        foreground: "#E0E0E0",
        "qubit-blue": "#00F3FF",
        "entanglement-purple": "#BC13FE",
        "decoherence-red": "#FF2A6D",
        "sidebar-bg": "#0A0A15",
        "sidebar-border": "#1F1F30",
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}
