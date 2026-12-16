import { copyFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'legacy-pages',
      writeBundle({ dir }) {
        // GitHub Pages needs a real entry file for each old URL.
        for (const page of ['about', 'projects']) {
          mkdirSync(join(dir, page), { recursive: true })
          copyFileSync(join(dir, 'index.html'), join(dir, page, 'index.html'))
        }
      },
    },
  ],
  assetsInclude: ['**/*.JPG', '**/*.pdf'],
})
