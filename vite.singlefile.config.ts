import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue(), viteSingleFile()],
  resolve: {
    alias: [
      {
        find: /^@\/router$/,
        replacement: fileURLToPath(new URL('./src/router/preview.ts', import.meta.url))
      },
      {
        find: /^\.\/router$/,
        replacement: fileURLToPath(new URL('./src/router/preview.ts', import.meta.url))
      },
      {
        find: /^\.\/plugins\/antd$/,
        replacement: fileURLToPath(new URL('./src/plugins/antd.preview.ts', import.meta.url))
      },
      {
        find: '@',
        replacement: fileURLToPath(new URL('./src', import.meta.url))
      }
    ]
  },
  build: {
    outDir: 'dist-single',
    emptyOutDir: true,
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true
      }
    }
  }
})
