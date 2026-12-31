import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { resolve } from 'node:path';
import { cpSync, existsSync } from 'node:fs';

/**
 * Copies the Partytown web-worker library from node_modules into
 * dist/~partytown/ so third-party services can later run inside an isolated
 * worker thread without any build-time secrets or network setup.
 */
/**
 * Swiper's stylesheet ships with a default blue theme color that nothing in
 * our palette may show. The runtime override lives in swiper-overrides.css;
 * this transform additionally rewrites the hex inside every emitted CSS
 * asset so the blue never reaches production at all.
 */
function stripSwiperBlue() {
  return {
    name: 'rx-strip-swiper-blue',
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === 'asset' && file.fileName.endsWith('.css') && typeof file.source === 'string') {
          file.source = file.source.replaceAll('#007aff', '#FFD400');
        }
      }
    }
  };
}

function partytownCopy() {
  return {
    name: 'rx-partytown-copy',
    closeBundle() {
      const source = resolve(import.meta.dirname, 'node_modules/@builder.io/partytown/lib');
      const target = resolve(import.meta.dirname, 'dist/~partytown');
      if (existsSync(source)) {
        cpSync(source, target, { recursive: true });
      }
    }
  };
}

export default defineConfig({
  base: './',
  // Dev/preview servers must accept the sandboxed preview host during
  // development; production serving is static files and is unaffected.
  server: { allowedHosts: true },
  preview: { allowedHosts: true },
  plugins: [
    react(),
    tailwindcss(),
    partytownCopy(),
    stripSwiperBlue(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['robots.txt', 'sitemap.xml', 'assets/icons/favicon.svg'],
      manifest: {
        name: 'RxKplorers - MBBS Russia Planner',
        short_name: 'RxKplorers',
        description: 'Honest MBBS Russia planning for Indian families: budgets, NMC rules, scam checks, and campus life in one place.',
        lang: 'en-IN',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#F4F3EF',
        background_color: '#F4F3EF',
        icons: [
          {
            src: './assets/icons/favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any'
          },
          {
            src: './assets/icons/pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: './assets/icons/pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: './assets/icons/pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest,json}'],
        // react-player ships optional HLS/DASH engines (roughly 1.4 MB) that
        // our YouTube/local-MP4 media never needs; they load from the network
        // only if a future stream ever requires them.
        globIgnores: ['**/hls-*.js', '**/dash.all.min-*.js'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true
      },
      devOptions: {
        enabled: false
      }
    })
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Inline nothing: every font/asset is emitted as a real file so the
    // strict font-src 'self' CSP never has to allow data: URIs.
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        // Fonts keep a stable, unhashed filename so index.html can preload
        // the primary text faces (Schibsted Grotesk latin variable, Caveat 700,
        // Geist Mono) at HTML parse time; the swap then lands before first
        // paint and the M1 sizer never has to re-measure (CLS fix, Phase 5).
        // Cache-busting relies on file content changing on release, which is
        // acceptable for faces that rarely change.
        assetFileNames(info) {
          const name = (info.names && info.names[0]) || 'asset';
          const dot = name.lastIndexOf('.');
          const base = dot >= 0 ? name.slice(0, dot) : name;
          const ext = dot >= 0 ? name.slice(dot + 1) : '';
          // Fonts keep a stable, unhashed filename so index.html can preload
          // the primary text faces at HTML parse time; the swap then lands
          // before first paint and the M1 sizer never re-measures (CLS).
          if (ext === 'woff2') return `assets/fonts/${base}.woff2`;
          // Rolldown's [ext] placeholder carries no leading dot, so the dot
          // is reconstructed here explicitly.
          if (ext) return `assets/${base}-[hash].${ext}`;
          return 'assets/[name]-[hash][ext]';
        },
        // Vite 8 (Rolldown) chunk groups. Only eagerly-used libraries are
        // pinned to named chunks; on-demand libraries (recharts, jspdf,
        // leaflet, cmdk/fuse, driver.js) rely on their React.lazy / dynamic
        // import() boundaries so shared helpers never leak into their chunks.
        codeSplitting: {
          groups: [
            { name: 'three', test: /[\\/]node_modules[\\/]three[\\/]/ },
            { name: 'leaflet', test: /[\\/]node_modules[\\/]leaflet[\\/]/ },
            { name: 'motion', test: /[\\/]node_modules[\\/]motion[\\/]/ },
            { name: 'framer', test: /[\\/]node_modules[\\/]framer-motion[\\/]/ },
            { name: 'gsap', test: /[\\/]node_modules[\\/]gsap[\\/]/ },
            { name: 'lenis', test: /[\\/]node_modules[\\/]lenis[\\/]/ },
            { name: 'lottie', test: /[\\/]node_modules[\\/](lottie-react|lottie-web)[\\/]/ }
          ]
        }
      }
    }
  }
});
