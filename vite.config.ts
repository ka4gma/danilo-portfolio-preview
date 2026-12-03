import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Cloudflare Workers serves the site from the domain root, so assets live under "/".
// GitHub Pages serves project sites from /<repository>/: its workflow sets BASE_PATH.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
})
