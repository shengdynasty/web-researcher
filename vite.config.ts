import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/ddg-api': {
        target: 'https://api.duckduckgo.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/ddg-api/, ''),
        secure: true,
      },
    },
  },
})
