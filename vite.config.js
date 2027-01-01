import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base: the same build works at the domain root (Netlify) and under
// a sub-path such as /devfolio/ (GitHub Pages). Routing uses the URL hash,
// like the Flutter build did, so no server-side SPA fallback is required.
export default defineConfig({
  base: './',
  plugins: [react()],
})
