import { defineConfig } from '@tailwindcss/postcss'

export default defineConfig({
  content: [
    "./src/**/*.{html,js,jsx,ts,tsx}",
    "./index.html"
  ],
  theme: {
    extend: {},
  },
  plugins: [],
})
