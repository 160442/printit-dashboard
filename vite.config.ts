import path from 'path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// The real backend lives on Render and sets a SameSite=Strict session cookie.
// Calling it cross-origin from the browser would drop that cookie, so we proxy
// both the API and the media routes through the dev server (same-origin).
const DEFAULT_BACKEND_HOST = 'print-it-g3bv.onrender.com'

const makeBackend = (host: string) => ({
  target: `https://${host}`,
  changeOrigin: true,
  secure: true,
  cookieDomainRewrite: 'localhost',
  // Render free instances can take a while to wake up.
  timeout: 90_000,
  proxyTimeout: 90_000,
  headers: { Origin: 'http://localhost:3001' },
})

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backend = makeBackend(env.VITE_BACKEND_HOST || DEFAULT_BACKEND_HOST)

  return {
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
  }
})
