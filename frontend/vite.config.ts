import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
    strictPort: true,
    allowedHosts: ['localhost', '127.0.0.1', 'admin.localhost'],
    watch: {
      // Bind-mounted source on Docker Desktop / WSL (see CHOKIDAR_USEPOLLING in docker-compose)
      usePolling: process.env.CHOKIDAR_USEPOLLING === 'true',
    },
  },
})
