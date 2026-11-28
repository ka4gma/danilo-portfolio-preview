import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves project sites from /<repository>/.
export default defineConfig({
  base: '/danilo-portfolio-preview/',
  plugins: [react()],
})
