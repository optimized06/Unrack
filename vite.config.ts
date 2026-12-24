import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'manifest-light.webmanifest'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,jpg,gif,woff,woff2}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
      manifest: {
        name: 'UNRACK',
        short_name: 'UNRACK',
        description: 'Offline-first strength training tracker',
        theme_color: '#0C0C0C',
        background_color: '#0C0C0C',
        display: 'standalone',
        start_url: '/',
        icons: []
      }
    })
  ],
  resolve: { alias: { '@': '/src' } }
})
