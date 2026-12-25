import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/korean-history-level1-note/',
  plugins: [react(), tailwindcss()],
})
