import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  resolve: {
    alias: {
      '@maniculeicons/icons': r('./packages/core/src/index.ts'),
      '@maniculeicons/react': r('./packages/react/src/index.ts'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // long-lived vendor chunks cache across deploys; the icon data is its own chunk
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
            { name: 'motion', test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/, priority: 20 },
            { name: 'gsap', test: /node_modules[\\/]gsap[\\/]/, priority: 20 },
            { name: 'icons', test: /packages[\\/]core[\\/]src[\\/]icons[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
})
