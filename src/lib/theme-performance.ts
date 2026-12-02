import fs from "fs";
import path from "path";

const IMG_TAG_RE = /<img\b[^>]*>/gi;

const CATALOG_ASSET_RE =
  /(\/(?:catalog|printing-hub-logo)[a-zA-Z0-9_./-]*)\.(jpe?g|png)(?=["'?\s])/gi;

const THEME_STYLE_BASE = [
  "vendor.css",
  "theme.css",
  "cart.css",
  "component-custom-card.css",
  "component-deferred-media.css",
  "section-buttons-with-icon.css",
  "section-collapsible-tabs.css",
] as const;

export type FoxThemeTemplate = "index" | "collection" | "page" | "product";

const THEME_STYLE_BY_TEMPLATE: Record<
  Exclude<FoxThemeTemplate, "index">,
  readonly string[]
> = {
  collection: [
    ...THEME_STYLE_BASE,
    "component-multicolumn-card.css",
    "component-product-variant-picker.css",
    "section-collection-list.css",
    "section-collection-hero.css",
    "collection.css",
  ],
  product: [
    ...THEME_STYLE_BASE,
    "component-multicolumn-card.css",
    "component-product-variant-picker.css",
    "section-collection-list.css",
    "section-main-product.css",
  ],
  page: [...THEME_STYLE_BASE, "component-multicolumn-card.css"],
};

const HOME_ONLY_SCRIPTS = new Set([
  "buttons-with-icon-list.js",
  "countdown-timer.js",
  "favorite-products.js",
  "featured-collection.js",
  "image-cards.js",
  "subscription-popup.js",
]);

function styleFileFromLink(line: string): string | null {
  const match = line.match(/\/([^/"?]+\.css)(?:\?[^"]*)?"/i);
  return match?.[1] ?? null;
}

export function filterThemeStyleLinks(
  stylesHtml: string,
  template: FoxThemeTemplate,
): string {
  if (template === "index") {
    return stylesHtml;
  }
  const allowed = new Set(THEME_STYLE_BY_TEMPLATE[template]);
  return stylesHtml
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => {
      const file = styleFileFromLink(line);
      return Boolean(file && allowed.has(file));
    })
    .join("\n");
}

export function filterThemeScriptUrls(
  urls: readonly string[],
  template: FoxThemeTemplate,
): string[] {
  if (template === "index") {
    return [...urls];
  }

  return urls.filter((src) => {
    const file = src.split("/").pop()?.split("?")[0] ?? "";
    if (HOME_ONLY_SCRIPTS.has(file)) {
      return false;
    }
    if (template === "page" && (file === "collection-list.js" || file === "facets.js")) {
      return false;
    }
    if (template === "product" && file === "facets.js") {
      return false;
    }
    return true;
  });
}

function keepImageEager(tag: string, before: string): boolean {
  if (/\bcollection-hero__image\b/i.test(tag)) {
    return true;
  }

  const window = before.slice(-1200);
  if (/\bheader__logo\b/i.test(window) && /\bclass="[^"]*\blogo\b/i.test(tag)) {
    return true;
  }
  if (/\/printing-hub-logo/i.test(tag)) {
    return true;
  }

  const mediaIdx = window.lastIndexOf("product__media-item-container");
  const cardWrapIdx = window.lastIndexOf("product-card__image-wrapper");
  if (mediaIdx !== -1 && mediaIdx > cardWrapIdx) {
    return true;
  }

  const heroChunk = window.slice(-700);
  if (
    (/\bhero__media\b/i.test(heroChunk) || /\bcollection-hero\b/i.test(heroChunk)) &&
    !/\bproduct-card__image-wrapper\b/i.test(heroChunk.slice(-350))
  ) {
    return true;
  }

  const cardMediaIdx = window.lastIndexOf("card-media__media");
  const productGridIdx = window.lastIndexOf("product-grid");
  if (cardMediaIdx !== -1 && cardMediaIdx > productGridIdx) {
    return true;
  }

  return false;
}

function lazyLoadImgTag(tag: string): string {
  let next = tag.replace(/\sloading="eager"/gi, ' loading="lazy"');
  if (!/\bloading="/i.test(next)) {
    next = next.replace(/^<img\b/i, '<img loading="lazy"');
  }
  next = next.replace(/\s+fetchpriority="high"/gi, "");
  return next;
}

function catalogWebpExists(publicPath: string): boolean {
  if (!publicPath.startsWith("/")) {
    return false;
  }
  const rel = publicPath.replace(/^\//, "");
  return fs.existsSync(path.join(process.cwd(), "public", rel));
}

/** Use smaller `.webp` siblings when present (see `npm run optimize-catalog-images`). */
export function preferCatalogWebpUrls(html: string): string {
  return html.replace(CATALOG_ASSET_RE, (match, base: string, ext: string) => {
    const webpPath = `${base}.webp`;
    return catalogWebpExists(webpPath) ? webpPath : `${base}.${ext}`;
  });
}

/** Defer grid/thumbnail images; keep hero + primary product media eager for LCP. */
export function optimizeMirrorImageLoading(html: string): string {
  let out = "";
  let lastIndex = 0;

  for (const match of html.matchAll(IMG_TAG_RE)) {
    const tag = match[0];
    const index = match.index;
    if (index === undefined) {
      continue;
    }
    out += html.slice(lastIndex, index);
    const before = html.slice(Math.max(0, index - 1200), index);
    out += keepImageEager(tag, before) ? tag : lazyLoadImgTag(tag);
    lastIndex = index + tag.length;
  }

  out += html.slice(lastIndex);
  return out;
}