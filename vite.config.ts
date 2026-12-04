import path from 'path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// The real backend lives on Render and sets a SameSite=Strict session cookie.
// Calling it cross-origin from the browser would drop that cookie, so we proxy
// both the API and the media routes through the dev server (same-origin).
const backend = {
  target: 'https://print-it-g3bv.onrender.com',
  changeOrigin: true,
  secure: true,
  cookieDomainRewrite: 'localhost',
  // Render free instances can take a while to wake up.
  timeout: 90_000,
  proxyTimeout: 90_000,
  headers: { Origin: 'http://localhost:3001' },
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 3001,
    strictPort: true,
    proxy: {
      '/api': backend,
      '/media': backend,
    },
  },
})
