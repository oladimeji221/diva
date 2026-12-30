import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
// Relative base: the built site works from any folder, including XAMPP.
export default defineConfig({ base: './', plugins: [vue()], build: { chunkSizeWarningLimit: 900 } })
