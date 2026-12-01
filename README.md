# Paper Squishy Templates

A simple static site with free Christmas paper squishy printables. Each template has a front and back, a color version and a coloring version, and PDFs for A4 and US Letter.

This is version 1: five Christmas designs, a how-to page, and no accounts or ads.

## Pages

- `/` — home
- `/templates/christmas/` — Christmas template list
- `/templates/christmas/christmas-tree/`
- `/templates/christmas/gingerbread-cookie/`
- `/templates/christmas/snowman/`
- `/templates/christmas/candy-cane/`
- `/templates/christmas/christmas-butter/`
- `/how-to-make-a-paper-squishy/`
- `/sitemap.xml` and `/robots.txt`

## Setup

```bash
npm install
```

Optional: copy `.env.example` to `.env` and set `PUBLIC_SITE_URL` to the real site origin. Canonical URLs, the sitemap, and `robots.txt` use this value. The fallback is `https://paper-squishy-templates.vercel.app`.

Change the public site name in `src/config.ts` (`siteConfig.name`). Leave `contactEmail` empty until you have a public address; the footer will not show an email.

## Scripts

```bash
npm run generate   # rebuild SVG pieces, preview PNGs, and PDFs
npm run dev        # local preview at http://localhost:4321
npm run build      # write static files to dist/
npm run preview    # serve the production build
```

`npm run generate` needs Google Chrome (or Chromium) at `/usr/bin/google-chrome`, or set `CHROME_PATH`. Artwork lives in `scripts/artwork.mjs`. Generated files are committed under `public/`.

## Deploy on Vercel

1. Push this project to a Git host, or upload the folder in the Vercel dashboard.
2. Import the project. The default Astro settings are enough: build command `npm run build`, output directory `dist`.
3. Set `PUBLIC_SITE_URL` to the `*.vercel.app` URL (or a later custom domain).
4. Turn on Vercel Web Analytics in the project. The `@vercel/analytics` component is already in the layout; it is harmless if analytics are not enabled yet.

Do not add accounts, forms, or ads without a separate review.

## License for the printables

Free for personal, family, and classroom use. Please do not resell the files. The drawings are original and do not use trademarked characters.
