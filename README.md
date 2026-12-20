# Maxwell Zhu’s portfolio

[Maxwell Zhu](https://maxwellzhudev.com) — a single-page portfolio built with React, Vite and Canvas 2D.

## Development

Use Node.js 20 and run `npm ci` to install dependencies from the lockfile. Run `npm run dev` for local development, `npm run lint` to check the source, and `npm run build` followed by `npm run preview` to review the production build.

## Updating content

- Edit the introduction, location details and navigation in `src/root.jsx`.
- The Mount Cook landscape and transitions live in `src/horizon.js`. The Piha landscape lives in `src/piha.js` and the Manhattan skyline in `src/city.js`. The Tāne Mahuta illustration lives in `src/forest.js`. Edit responsive styles in `src/horizon.css`.
- Contact addresses and social profiles live in `src/links.js`.
- The site serves `src/assets/maxwell.webp`, `src/assets/piha.webp`, `src/assets/edge.webp`, `src/assets/forest.webp` and `src/assets/Resume.pdf`. Inter is self-hosted under the [SIL Open Font License](public/inter-license.txt).

GitHub Actions builds and publishes `dist/` to GitHub Pages on pushes to `main`. The build includes entry points for existing links to `/about` and `/projects`.
