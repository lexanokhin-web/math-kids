import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Math Kids – Mathe, Deutsch & Lesen',
        short_name: 'Math Kids',
        description: 'Mathe, Deutsch und Lesen spielerisch üben',
        lang: 'de',
        theme_color: '#F2F7FD',
        background_color: '#F2F7FD',
        display: 'standalone',
        orientation: 'any',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.webp',
            sizes: '512x512',
            type: 'image/webp'
          },
          {
            src: 'pwa-512x512.webp',
            sizes: '512x512',
            type: 'image/webp',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2}'],
        // Pictures of the old design, no page shows them any more, and those of the second island (see below)
        globIgnores: ['**/node_modules/**/*', 'images/{hero_fox,banner_olympiad,mascot_fox}.webp', 'images/wolken/**'],
        runtimeCaching: [
          {
            // The second island opens after many weeks. WorldView fetches its pictures shortly before.
            urlPattern: /\/images\/wolken\/.*\.webp/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'wolken', cacheableResponse: { statuses: [200] } }
          },
          {
            // Recordings are kept once they were fetched whole, see src/audio/player.ts
            urlPattern: /\/audio\/.*\.mp3/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'recordings',
              rangeRequests: true,
              expiration: { maxEntries: 1500 },
              cacheableResponse: { statuses: [200] }
            }
          }
        ]
      }
    })
  ],
})
