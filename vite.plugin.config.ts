import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  base: './',
  plugins: [vue()],
  resolve: {
    alias: [
      {
        find: /^@\/router$/,
        replacement: fileURLToPath(new URL('./src/router/preview.ts', import.meta.url)),
      },
      {
        find: /^\.\/router$/,
        replacement: fileURLToPath(new URL('./src/router/preview.ts', import.meta.url)),
      },
      {
        find: '@',
        replacement: fileURLToPath(new URL('./src', import.meta.url)),
      },
    ],
  },
  build: {
    outDir: 'dist-plugin/ui',
    emptyOutDir: true,
  },
})
