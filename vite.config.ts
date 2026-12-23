import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Keep the same dist deployable at the domain root or under a Pages repository.
  base: './',
  plugins: [
    react(),
    {
      name: 'include-license-notices',
      apply: 'build',
      generateBundle() {
        for (const fileName of ['LICENSE', 'NOTICE.md']) {
          const source = readFileSync(new URL(fileName, import.meta.url))
          this.emitFile({ type: 'asset', fileName, source })
        }
      },
    },
  ],
})
