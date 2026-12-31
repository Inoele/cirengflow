import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  preview: {
    allowedHosts: [
      'adorable-respect-production-4f3a0ea4.up.railway.app',
      'cirengflow-app.up.railway.app',
    ],
  },
})