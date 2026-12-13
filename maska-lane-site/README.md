# Maska Lane (concept cafe website)

A scroll-driven 3D cafe landing page: Three.js hero scene that changes from morning to night as you scroll, a tabbed menu with 32 priced items, photo gallery, reviews, and a Ghatkopar location map. No framework, no backend.

Stack: Vite + vanilla JS + Three.js. Fonts are self-hosted (Anton, DM Sans, Fraunces).

## Run it

    npm install
    npm run dev        # local dev server
    npm run build      # production build into dist/
    npm run preview    # serve the production build

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. On vercel.com choose "Add New Project", import the repo. Vercel detects Vite automatically (build command `npm run build`, output directory `dist`).
3. Deploy. Every push to `main` redeploys.

## Reuse it for a real client

Everything client-specific is in `src/config.js`: name, tagline, address, hours, cost for two, WhatsApp number, menu items and prices, feature cards, reviews and gallery captions. Swap the photos in `public/img/` (keep the file names, or change them in `config.js`).

Before going live for a real client:
- Set `reviews.sample = false` and paste in their real Google reviews and rating.
- Add their `whatsappNumber` (digits with country code, for example `919876543210`).
- Remove `<meta name="robots" content="noindex, nofollow">` in `index.html` so Google can index the site.
- Update the title, description and `mapQuery` (the Google Maps embed uses this search text).
- Replace the "concept design" credit in `config.js`.

## Notes

- The photos are AI-generated for a fictional cafe. Use real photos for real clients.
- On phones and low-core devices the 3D scene drops shadows, dust and pixel ratio so it stays smooth. If WebGL is unavailable the hero falls back to a static photo.
- `npm run build:single` makes one self-contained HTML file in `dist-single/` (handy for previews).
