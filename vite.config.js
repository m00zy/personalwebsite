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
        // Cached portfolio pages can still link to these earlier PDF filenames.
        for (const name of ['Resume-CnKWyH7Z.pdf', 'Resume-BtWy6dkK.pdf', 'Resume-gR1zmbdL.pdf', 'Resume-BRQ-cxYf.pdf', 'Resume-B3pijQr2.pdf', 'Resume-CI-PiDVA.pdf', 'Resume-CwOJhbMJ.pdf', 'Resume-BclT7zo7.pdf', 'Resume-xPOczLsB.pdf', 'Resume-CUTPRJK0.pdf', 'Resume-DL9WvLVb.pdf', 'Resume-B_DL90nj.pdf', 'Resume-MU2fWlc8.pdf']) {
          copyFileSync('src/assets/Resume.pdf', join(dir, 'assets', name))
        }
        // GitHub Pages needs a real entry file for each old URL.
        for (const page of ['about', 'projects']) {
          mkdirSync(join(dir, page), { recursive: true })
          copyFileSync(join(dir, 'index.html'), join(dir, page, 'index.html'))
        }
      },
    },
  ],
})
