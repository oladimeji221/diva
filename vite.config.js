import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import seo from './tools/seo.mjs'
// Relative base: the built site works from any folder, including XAMPP.
export default defineConfig({ base: './', plugins: [vue(), seo()], build: { chunkSizeWarningLimit: 900 } })
