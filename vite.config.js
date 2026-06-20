import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Proxy all API requests to the Spring Boot backend
      '/api': {
        target: 'http://localhost:30000',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
