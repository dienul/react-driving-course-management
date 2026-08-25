import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, process.cwd(), 'VITE_')
  const apiBaseUrl = environment.VITE_API_BASE_URL
  const canProxyApi = /^https?:\/\//.test(apiBaseUrl ?? '')

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      proxy: canProxyApi
        ? {
            '/api': {
              target: apiBaseUrl,
              changeOrigin: true,
            },
          }
        : undefined,
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router'],
            'query-vendor': ['@tanstack/react-query', 'axios'],
            'motion-vendor': ['motion/react'],
            'form-vendor': ['react-hook-form', '@hookform/resolvers/zod', 'zod'],
            'ui-vendor': [
              '@radix-ui/react-label',
              '@radix-ui/react-separator',
              '@radix-ui/react-slot',
              'lucide-react',
              'sonner',
            ],
          },
        },
      },
    },
  }
})
