import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({ base: './', plugins: [react()], build: { target: 'es2021', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 }, server: { proxy: { '/socket.io': { target: 'http://localhost:8787', ws: true }, '/healthz': 'http://localhost:8787' } } })
