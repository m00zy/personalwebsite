# Maxwell Zhu’s portfolio

[Maxwell Zhu](https://maxwellzhudev.com) — a single-page portfolio built with React, Vite and Canvas 2D.

## Development

Use Node.js 20 and run `npm ci` to install dependencies from the lockfile. Run `npm run dev` for local development, `npm run lint` to check the source, and `npm run build` followed by `npm run preview` to review the production build.

## Updating content

- Edit the introduction and navigation in `src/components/root.jsx` and contact links in `src/links.js`.
- Update scene order, dates, coordinates and photo references in `src/scenes/locations.js`.
- Edit the Mount Cook landscape and shared transitions in `src/scenes/horizon.js`. The other landscapes live alongside it in `piha.js`, `city.js` and `forest.js`.
- Adjust responsive layouts and photo crops in `src/horizon.css`.
- Keep the photos, résumé and Inter font in `src/assets/`. Vite copies the [font licence](public/inter-license.txt) and custom domain file from `public/` into the build.

GitHub Actions builds and publishes `dist/` to GitHub Pages on pushes to `main`. The build includes entry points for existing links to `/about` and `/projects`.
