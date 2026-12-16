# Maxwell Zhu’s portfolio

[Maxwell Zhu](https://maxwellzhudev.com) — a single-page portfolio built with React, Vite and Tailwind’s base styles.

## Development

Use Node.js 20 and run `npm ci` to install dependencies from the lockfile. Run `npm run dev` for local development, `npm run lint` to check the source, and `npm run build` followed by `npm run preview` to review the production build.

## Updating content

- Edit the introduction in `src/routes/Home.jsx`, projects in `src/routes/projects.jsx` and background in `src/routes/about.jsx`.
- Contact addresses and social profiles live in `src/links.js`.
- The site serves `src/assets/maxwell.webp` and `src/assets/Resume.pdf`. Inter is self-hosted under the [SIL Open Font License](public/inter-license.txt).

GitHub Actions builds and publishes `dist/` to GitHub Pages on pushes to `main`. The build includes entry points for existing links to `/about` and `/projects`.
