# Paper Squishy Templates

A simple static site with free paper squishy printables. Each template has a front and back, a color version and a coloring version, and PDFs for A4 and US Letter.

The catalog has 120 free templates across food, animals, Christmas, Halloween, fruit, cute charms, and school supplies. Existing URLs such as `/templates/food/butter/` and `/templates/christmas/christmas-tree/` stay in place. There is also a coloring-pages hub, Squishy Maker (a DIY customize / squish / print game; `/paper-squishy-simulator/` still works), a how-to page, and a sales page for the $3.99 All-in-One 120 Templates Bundle. Individual template downloads stay free. The seasonal $9.99 Christmas Complete Pack is retired; `/christmas-pack/` explains the change and does not sell that pack.

## Pages

- `/` — home
- `/templates/food/` — food template list
- `/templates/butter/` — butter collection hub
- `/templates/food/butter/`
- `/templates/food/strawberry-milk/`
- `/templates/food/toast-bread/`
- `/templates/food/potato-chips/`
- `/templates/food/boba-tea/`
- `/templates/christmas/` — Christmas template list
- `/templates/christmas/christmas-tree/`
- `/templates/christmas/gingerbread-cookie/`
- `/templates/christmas/snowman/`
- `/templates/christmas/candy-cane/`
- `/templates/christmas/christmas-butter/`
- `/how-to-make-a-paper-squishy/`
- `/ai-paper-squishy/` — AI Paper Squishy Designer
- `/ko/ai-paper-squishy/` — Korean AI Paper Squishy Designer
- `/pricing/` and `/ko/pricing/` — free templates, the $3.99 bundle, and AI credit packs
- `/squishy-maker/` — Squishy Maker (DIY customize, squish, print)
- `/paper-squishy-simulator/` — same Squishy Maker experience; kept for existing links
- `/ko/squishy-maker/` — Korean Squishy Maker
- `/ko/paper-squishy-simulator/` — Korean alias of Squishy Maker
- `/all-in-one-bundle/` — paid bundle sales page ($3.99, one-time)
- `/all-in-one-bundle/thanks/` — post-checkout thank-you page (issues a download link only after the server verifies payment)
- `/christmas-pack/` — retired Christmas pack notice; existing indexed URL stays live
- `/christmas-pack/thanks/` — recovery page for earlier Christmas pack purchases
- `/download/` — signed download page after a verified payment
- `/terms/` and `/privacy/`
- `/sitemap.xml` and `/robots.txt`

## Setup

```bash
npm install
```

Optional: copy `.env.example` to `.env` and set `PUBLIC_SITE_URL` to the real site origin. Canonical URLs, the sitemap, and `robots.txt` use this value. The fallback is `https://papersquishytemplates.com`.

Set `PUBLIC_PAYMENTS_ENABLED=true` at build time when checkout is ready. If it is empty, the pack sales page shows a disabled “Coming soon” button. An email provider is not required.

Automatic delivery (Waffo checkout session, webhook, private Blob, in-page signed `/download/` link) is documented in `SETUP-PAYMENTS.md`. The thank-you page does not unlock the pack from the return URL alone. Do not put the paid ZIP in `public/` or `dist/`.

Change the public site name in `src/config.ts` (`siteConfig.name`). The public contact email is `siteConfig.contactEmail` and is shown in the footer.

## Scripts

```bash
npm run generate        # rebuild free SVG pieces, preview PNGs, and PDFs
npm run generate:paid   # rebuild the retired Christmas pack ZIP and watermarked previews
npm run generate:bundle # rebuild the 120-template all-in-one ZIP
npm run dev             # local preview at http://localhost:4321
npm run build           # write static files to dist/
npm run preview         # serve the production build
npm test                # payment webhook, status, recover, and download-token tests
```

`npm run generate` and `npm run generate:paid` need Google Chrome (or Chromium) at `/usr/bin/google-chrome`, or set `CHROME_PATH`. Free artwork lives in `scripts/artwork.mjs` and is committed under `public/`.

Paid artwork lives in `scripts/paid-artwork.mjs`. `npm run generate:paid` writes print-ready PDFs and a ZIP to `../paid-pack/` (override with `PAID_PACK_DIR`). That folder is outside the deployed site on purpose. Only watermarked, low-resolution previews are written to `public/images/pack-previews/`.

## Deploy on Vercel

1. Push this project to a Git host, or upload the folder in the Vercel dashboard.
2. Import the project. The default Astro settings are enough: build command `npm run build`, output directory `dist`.
3. Set `PUBLIC_SITE_URL` to `https://papersquishytemplates.com`.
4. Turn on Vercel Web Analytics in the project. The `@vercel/analytics` component is already in the layout; it is harmless if analytics are not enabled yet.

Do not add accounts, forms, or ads without a separate review.

## License for the printables

Free for personal, family, and classroom use. Please do not resell the files. The drawings are original and do not use trademarked characters.
