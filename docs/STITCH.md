# Stitch ↔ Printing Hub workflow

This site is generated from Google **Stitch** project **Custom Printing E-Commerce Platform**.

| Field | Value |
|--------|--------|
| Project ID | `2823891048448059260` |
| Resource name | `projects/2823891048448059260` |
| Stitch UI | [stitch.withgoogle.com](https://stitch.withgoogle.com) |

## Cursor MCP

Stitch is connected via MCP (`user-stitch` / `stitch` in `~/.cursor/mcp.json`). In chat you can ask the agent to:

- `list_screens` — see pages in the project
- `download_file` — pull HTML for a screen (`htmlCode.name` from `get_screen`)
- `edit_screens` — change a design from a text prompt (slow; do not retry immediately)

**Do not commit** your MCP API key.

## Repo layout

| Path | Purpose |
|------|---------|
| `reference/*.html` | Raw exports from Stitch |
| `reference/partials/header.html` | Shared header (from Home screen) |
| `reference/partials/footer.html` | Shared footer (from Home screen) |
| `src/content/*.html` | Per-page `<main>` content (header/footer stripped) |
| `src/components/StitchPage.tsx` | Renders a content slug inside `SiteLayout` |

## Screen → route map

| Stitch screen | `src/content` slug | Route |
|---------------|-------------------|--------|
| Printing Hub - Home | `home` | `/` |
| Business Corporate Collection | `business-corporate` | `/collections/business-corporate` |
| Luxury Business Cards Detail | `luxury-business-cards` | `/products/luxury-business-cards` |
| Shopping Cart & Shipping Calculator | `cart` | `/cart` |
| Book an Appointment & Custom Quote | `quote` | `/quote` |
| About Us (Exact Match) | `about` | `/about` |
| Pen Collection (Exact Match) | `pen` | `/collections/pen` |
| Notebook Collection (Exact Match) | `notebook` | `/collections/notebook` |

## Updating after a Stitch change

1. Edit the screen in Stitch.
2. In Cursor, run `download_file` for that screen’s `.../fileEntries/html`.
3. Save HTML under `reference/<name>.html`.
4. Re-run the extraction step (or ask the agent) to refresh `reference/partials/*` and `src/content/*`.
5. `npm run dev` and verify the route.

## Local dev

```bash
cd /home/zaid/WebProjects/printinghub
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).