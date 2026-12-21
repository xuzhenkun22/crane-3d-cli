import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const offlinePolicy = "default-src 'none'; script-src 'self'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'"

export default defineConfig(({ mode }) => ({
  plugins: [vue(), ...(mode === 'android' ? [{
    name: 'android-offline-policy',
    transformIndexHtml: () => [{
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: offlinePolicy },
      injectTo: 'head-prepend',
    }],
  }] : [])],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/build/three.core.js')) return 'three-core'
          if (id.includes('/node_modules/three/')) return 'three-webgl'
        },
      },
    },
  },
}))
