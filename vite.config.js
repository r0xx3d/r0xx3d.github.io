import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import markdown from './plugins/markdown.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    markdown(),
    react(),
    tailwindcss(),
  ],
  base: '/',
})
