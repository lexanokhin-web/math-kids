import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { voskEngine } from './scripts/speech/vosk-plugin'

// https://vite.dev/config/
export default defineConfig({
  // Shown to parents as the version
  define: { __BUILT__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
  // Both workers belong to the voice answers, see src/speech
  worker: { format: 'es', plugins: () => [voskEngine()], rollupOptions: { output: { entryFileNames: 'assets/speech-[name]-[hash].js' } } },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Icons are fetched by the system when the app is installed, no page needs them offline
      includeManifestIcons: false,
      manifest: {
        id: '/',
        name: 'Math Kids – Mathe, Deutsch & Lesen',
        short_name: 'Math Kids',
        description: 'Mathe, Deutsch und Lesen spielerisch üben',
        lang: 'de',
        categories: ['education', 'kids'],
        theme_color: '#F2F7FD',
        background_color: '#F2F7FD',
        display: 'standalone',
        orientation: 'any',
        scope: '/',
        start_url: '/',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          // Android cuts its own shape out of this one
          { src: 'pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,webp,woff2}'],
        // One child uses one help language at most: it is kept once it was needed. The three pictures are from the old design, those of the second island follow below. Few use the voice answers.
        globIgnores: ['**/node_modules/**/*', 'assets/lang-*', 'assets/speech-*', 'audio/**', 'images/{hero_fox,banner_olympiad,mascot_fox}.webp', 'images/wolken/**'],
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
              // No limit: parents can load whole languages, see src/utils/offlineVoices.ts
              cacheableResponse: { statuses: [200] }
            }
          },
          {
            // Voice answers: src/speech/store.ts loads all parts when a grown-up switches them on
            urlPattern: /\/(assets\/(speech|vosk)-[^?]*|speech\/[^?]*\.bin)$/,
            handler: 'CacheFirst',
            options: { cacheName: 'speech', cacheableResponse: { statuses: [200] } }
          },
          {
            urlPattern: /\/assets\/lang-/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'languages',
              // All texts of one language are about 20 files
              expiration: { maxEntries: 80 },
              cacheableResponse: { statuses: [200] }
            }
          },
          {
            // After a release the files of the old version are gone from the host. A page from before could not open another screen and stayed white: in place of the missing file it gets one that loads the app anew.
            // This becomes part of sw.js as text, so it can only use what exists there. The key is the one of src/utils/freshStart.ts.
            urlPattern: /\/assets\/.*\.(js|css)$/,
            handler: async ({ request, url }) => {
              const answer = await fetch(request)
              if (answer.status !== 404) return answer
              const style = url.pathname.endsWith('.css')
              return new Response(style ? '' : `const key = 'mathkids_reloaded'
if (Date.now() - Number(sessionStorage.getItem(key)) < 60000) throw new Error('This file is gone')
sessionStorage.setItem(key, String(Date.now()))
location.reload()
export default () => null`, { headers: { 'Content-Type': style ? 'text/css' : 'text/javascript' } })
            }
          }
        ]
      }
    })
  ],
  build: {
    rollupOptions: {
      output: {
        // The libraries change rarely: in a file of their own they stay cached when the app is updated
        manualChunks: id => (/node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id) ? 'react' : undefined),
        // Translations get a name of their own, so that the offline list above can leave them out
        chunkFileNames: ({ facadeModuleId: file }) => {
          const set = /[\\/]quiz[\\/]sets[\\/](\w\w)[\\/]/.exec(file ?? '')
          return set ? `assets/lang-${set[1]}-[name]-[hash].js` : /[\\/]i18n[\\/]texts[\\/](?!de\.|ui\.)/.test(file ?? '') ? 'assets/lang-[name]-[hash].js' : 'assets/[name]-[hash].js'
        }
      }
    }
  }
})
