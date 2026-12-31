import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    fs: { allow: ['..'] }, // ../shared holds the logic used by both sides
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
      }
    }
  }
})
