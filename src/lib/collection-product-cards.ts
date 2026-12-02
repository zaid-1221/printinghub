import fs from "fs";
import path from "path";

const COLLECTIONS_DIR = path.join(
  process.cwd(),
  "reference",
  "shopify",
  "collections",
);

const ALL_COLLECTION_SECTION = "template--28733762011335__product-grid";

const PRODUCT_COLUMN_RE =
  /<div class="f-column product-column">[\s\S]*?<\/quick-view-modal>\s*<\/div>\s*<\/div>/g;

const HANDLE_RE =
  /view-event-payload='\{"product":\{"id":\d+,"title":"[^"]*","handle":"([^"]+)"/;

function normalizeCardSectionIds(card: string): string {
  return card.replace(
    /template--\d+__product-grid/g,
    ALL_COLLECTION_SECTION,
  );
}

let cachedAllCards: string | null = null;

/** Unique product-column HTML from every collection mirror (for shop-all grid). */
export function getAllCollectionProductCardsHtml(): string {
  if (cachedAllCards) {
    return cachedAllCards;
  }

  const byHandle = new Map<string, string>();
  if (!fs.existsSync(COLLECTIONS_DIR)) {
    cachedAllCards = "";
    return cachedAllCards;
  }

  for (const name of fs.readdirSync(COLLECTIONS_DIR)) {
    if (!name.endsWith("-main.html")) continue;
    const text = fs.readFileSync(path.join(COLLECTIONS_DIR, name), "utf8");
    for (const match of text.matchAll(PRODUCT_COLUMN_RE)) {
      const card = match[0];
      const handle = card.match(HANDLE_RE)?.[1];
      if (!handle || byHandle.has(handle)) continue;
      byHandle.set(handle, normalizeCardSectionIds(card));
    }
  }

  const cards = [...byHandle.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, card]) => card)
    .join("");

  cachedAllCards = cards;
  return cards;
}

export function countProductColumnsInHtml(html: string): number {
  return (html.match(/class="f-column product-column"/g) ?? []).length;
}

/** Inject full catalog into shop-all mirror (replaces first-page-only Shopify grid). */
export function expandAllCollectionProductGrid(html: string): string {
  const cards = getAllCollectionProductCardsHtml();
  if (!cards) {
    return html;
  }

  const count = countProductColumnsInHtml(cards);
  let out = html.replace(
    /data-products-count="\d+"/g,
    `data-products-count="${count}"`,
  );
  out = out.replace(/"productsCount":\d+/g, `"productsCount":${count}`);
  out = out.replace(
    /(<span class="reversed-link__text">[^<]+<\/span>\s*<span class="count">)\d+(<\/span>)/,
    `$1${count}$2`,
  );

  const listMatch = out.match(
    /(id="ProductsList"[^>]*>)([\s\S]*?)(<nav aria-label="Pagination")/,
  );
  if (!listMatch) {
    return out;
  }

  return out.replace(
    listMatch[0],
    `${listMatch[1]}${cards}${listMatch[3]}`,
  );
}