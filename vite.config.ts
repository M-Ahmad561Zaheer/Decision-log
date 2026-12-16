import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// `base: './'` keeps every asset path relative, so the build works on GitHub Pages
// under any repository name. Routing uses HashRouter, so deep links survive refresh.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
