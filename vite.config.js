import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // acessível pelo celular na mesma rede Wi-Fi
    proxy: { '/api': 'http://localhost:3333' },
  },
})
