import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  root: 'client',
  build: {
    outDir: '../public',
    emptyOutDir: true
  },
  server: {
    proxy: {
        '/api': 'http://localhost:3001',
        '/health': 'http://localhost:3001',
        '/check-ffmpeg': 'http://localhost:3001',
        '/convert': 'http://localhost:3001',
        '/tool': 'http://localhost:3001',
        '/api-docs': 'http://localhost:3001',
    }
  }
})
