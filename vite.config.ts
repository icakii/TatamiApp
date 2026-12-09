import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        // Push notifications: the push / notificationclick handlers.
        importScripts: ['push-sw.js'],
        runtimeCaching: [
          {
            // Schedule, belts, own payment status, notifications, etc. all
            // go through this one Supabase REST endpoint. NetworkFirst: fresh
            // data whenever online (StaleWhileRevalidate served the old
            // response right after a change), cached copy only when offline.
            urlPattern: /^https:\/\/.*\.supabase\.co\/rest\/v1\/.*/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'supabase-api-cache',
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 7 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      manifest: {
        name: 'Tatami',
        short_name: 'Tatami',
        // One app for every club: it opens on '/', which goes to your own club.
        id: '/',
        start_url: '/',
        scope: '/',
        description: 'Schedule, fees and news from your club',
        theme_color: '#f3ecdd',
        background_color: '#f3ecdd',
        display: 'standalone',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            // Android crops icons to its own shape; this one keeps the
            // seal inside the safe zone.
            src: '/icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
})
