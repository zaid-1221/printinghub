# Printing Hub (Next.js)

Marketing and storefront UI for Printing Hub, built from [Google Stitch](https://stitch.withgoogle.com) designs.

## Quick start

```bash
cd /home/zaid/WebProjects/printinghub
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Stitch workflow

See [docs/STITCH.md](docs/STITCH.md) for project ID, screen map, and how to refresh HTML from Stitch MCP.

After updating `reference/*.html`:

```bash
npm run stitch:extract
```

## Stack

- Next.js 16 (App Router)
- Tailwind CSS 4 (design tokens from Stitch home screen)
- Plus Jakarta Sans + Inter

## Production build

```bash
npm install
npm run build
npm start
```

Requires **Node.js 20.9+**. Copy `example.env` to `.env.local` for local overrides.

| Variable | Required | Purpose |
|----------|----------|---------|
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical URL (`https://printinghub.pk`) for SEO, sitemap, Open Graph |
| `SHOPIFY_MIRROR_HOST` | Optional | Source host when importing missing product HTML at runtime |

## Deploy (Vercel or similar)

1. Push the repo to GitHub (or connect the folder in Vercel).
2. Set **Framework Preset** to Next.js; build command `npm run build`, output defaults are fine.
3. Add environment variable `NEXT_PUBLIC_SITE_URL` to your production domain (no trailing slash).
4. Deploy. All mirrored collection and product pages are pre-rendered at build time; unknown product handles can still be fetched on first visit if `SHOPIFY_MIRROR_HOST` is reachable.

## Self-hosted (Docker / VPS)

Run `npm run build` then `npm start` (port 3000). Put nginx or Caddy in front for TLS. Ensure `reference/shopify/` HTML mirrors are included in the deployment artifact — they are read at build and runtime.