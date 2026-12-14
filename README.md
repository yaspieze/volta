# Volta — character-led 3D commissions

A responsive, TypeScript-powered portfolio and commission site for Volta. The visual direction takes cues from the source page's electric-blue, creator-made energy, with a distinct layout and component system.

## Run locally

Requirements: Node.js 20+

```bash
npm ci
npm run dev
```

Create the production build for the GitHub Pages project URL with:

```bash
npm run build:pages
```

The generated site is written to `dist/` with the `/volta/` base path.

## GitHub Pages publishing

This repository is set up to serve the built site from the `docs/` folder on `main`. The public site URL is:

`https://yaspieze.github.io/volta/`

In **Settings → Pages**, choose **Deploy from a branch**, then select **main** and **/docs**. For each site update, run `npm run build:pages`, copy the contents of `dist/` into `docs/`, then commit and push to `main`. GitHub Pages republishes the updated `docs/` contents.

## Updating content

- Commission availability is manually maintained in `src/main.ts` (`capacity` and `booked`).
- Prices, policies, and the Ko-fi link are in `index.html`.
- Portfolio images are local WebP files in `public/art/`.
- The Minecraft typeface is bundled locally from `src/assets/Minecraft.ttf`; it is listed as 100% Free on [DaFont](https://www.dafont.com/minecraft.font) (by Craftron Gaming).

No runtime server or third-party image host is required.
