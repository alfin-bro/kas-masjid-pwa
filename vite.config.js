import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.png',
        'og-logo-masjid.png',
        'icon-192.png',
        'icon-512.png',
        'logo-masjid.png',
        'logo-tpq.png',
        'fonts.css',
        'assets/kajian-bapak.jpg',
        'assets/kajian-ibu.jpg',
        'assets/jumat-berkah.jpg',
        'assets/masjid-hero.jpg'
      ],
      manifest: {
        name: 'Masjid Babul Jannah',
        short_name: 'Babul Jannah',
        description: 'Portal Transparansi Kas, Kajian, Majelis Taklim, TPQ & Qurban Masjid Babul Jannah.',
        lang: 'id',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f2f4f3',
        theme_color: '#f2f4f3',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      },
      workbox: {
        navigateFallback: '/index.html',
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,webmanifest}']
      }
    })
  ],
  server: {
    host: '0.0.0.0',
    port: 4173
  },
  preview: {
    host: '0.0.0.0',
    port: 4173
  }
});
