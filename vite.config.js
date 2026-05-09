import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Set base to './' for GitHub Pages deployment
// Change to '/repo-name/' if deploying to a subdirectory
export default defineConfig({
  plugins: [react()],
  base: '/latent-space-navigator/',
})
