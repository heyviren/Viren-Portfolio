import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Ship only minified code: no source maps that would expose the original source.
    sourcemap: false,
    minify: true,
  },
})
