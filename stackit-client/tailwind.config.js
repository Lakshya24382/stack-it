/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        stackit: {
          primary: '#0ea5e9',
          secondary: '#64748b',
          accent: '#f59e0b',
        },
      },
    },
  },
  plugins: [],
};
