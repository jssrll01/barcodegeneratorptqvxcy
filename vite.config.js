import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const icon = (src, sizes, purpose) => ({ src, sizes, type: 'image/png', purpose })
const shortcutIcon = [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }]

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'icon.svg', 'og-image.png', 'icons/*.png'],
      manifest: {
        id: '/',
        name: 'Barcoder',
        short_name: 'Barcoder',
        description: 'Generate and scan barcodes and QR codes. Works fully offline.',
        start_url: '/scan',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#0f766e',
        background_color: '#f3f6f5',
        categories: ['utilities', 'productivity'],
        icons: [
          icon('/icons/icon-192.png', '192x192', 'any'),
          icon('/icons/icon-512.png', '512x512', 'any'),
          icon('/icons/icon-maskable-512.png', '512x512', 'maskable')
        ],
        shortcuts: [
          { name: 'Scan', short_name: 'Scan', url: '/scan', icons: shortcutIcon },
          { name: 'Generate', short_name: 'Generate', url: '/generate', icons: shortcutIcon },
          { name: 'History', short_name: 'History', url: '/history', icons: shortcutIcon }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,woff,wasm,webmanifest}'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024
      }
    })
  ],
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 800 }
})
