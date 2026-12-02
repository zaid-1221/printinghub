import fs from "fs";
import path from "path";

import { resolveShopifyImageUrl } from "@/lib/local-catalog-images";
import { resolveProductHandleCatalogImage } from "@/lib/product-handle-images";

const THEME_MIRROR_DIR = path.join(process.cwd(), "reference", "shopify");
const COLLECTIONS_DIR = path.join(THEME_MIRROR_DIR, "collections");
const PRODUCTS_DIR = path.join(THEME_MIRROR_DIR, "products");

export const PRODUCT_STUB_MARKER = "<!-- ip-product-stub -->";

type ProductCardMeta = {
  title: string;
  image: string;
};

let cardIndex: Map<string, ProductCardMeta> | null = null;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function humanizeHandle(handle: string): string {
  return handle
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function normalizeAssetUrl(url: string): string {
  return url
    .replace(/^\/\//, "https://")
    .replace(/&amp;/g, "&")
    .split("&width=")[0]!
    .concat(url.includes("&width=") ? "&width=1200" : "");
}

const CARD_PAYLOAD_PATTERNS = [
  /view-event-payload='\{"product":\{"id":\d+,"title":"([^"]+)","handle":"([^"]+)"/g,
  /view-event-payload="\{&quot;product&quot;:\{&quot;id&quot;:\d+,&quot;title&quot;:&quot;([^&]+)&quot;,&quot;handle&quot;:&quot;([^&]+)&quot;/g,
];

const STUB_PLACEHOLDER_IMAGE_RE =
  /(?:printing-hub-logo|printing-hub-logo)(?:\.png)?/i;

const STUB_GALLERY_IMG_RE =
  /(class="product__media-gallery[\s\S]*?<img\b[^>]*\bsrc=")([^"]+)(")/;

function scanHtmlForCards(text: string, into: Map<string, ProductCardMeta>) {
  for (const pattern of CARD_PAYLOAD_PATTERNS) {
    pattern.lastIndex = 0;
    for (const match of text.matchAll(pattern)) {
      const title = match[1];
      const handle = match[2];
      if (!title || !handle) continue;

      const start = match.index ?? 0;
      const slice = text.slice(start, start + 5000);
      const imgMatch = slice.match(
        /product-card__image--main[\s\S]*?\bsrc="([^"]+)"/,
      );
      const rawImage = imgMatch?.[1]
        ? normalizeAssetUrl(imgMatch[1].replace(/&amp;/g, "&"))
        : "";
      let image = rawImage ? resolveShopifyImageUrl(rawImage) : "";
      if (!image) {
        image = resolveProductHandleCatalogImage(handle);
      }

      const existing = into.get(handle);
      if (!existing || (image && !existing.image)) {
        into.set(handle, { title, image });
      }
    }
  }
}

function stubImageIsPlaceholder(src: string): boolean {
  return (
    STUB_PLACEHOLDER_IMAGE_RE.test(src) ||
    src === "/printing-hub-logo.png" ||
    src.endsWith("/printing-hub-logo.png")
  );
}

/** Swap logo placeholders in on-disk stubs for the collection card hero image. */
export function hydrateStubProductImage(html: string, handle: string): string {
  if (!html.includes(PRODUCT_STUB_MARKER)) {
    return html;
  }

  const meta = getProductCardIndex().get(handle);
  if (!meta?.image) {
    return html;
  }

  return html.replace(
    STUB_GALLERY_IMG_RE,
    (full, pre: string, src: string, post: string) => {
      if (!stubImageIsPlaceholder(src)) {
        return full;
      }
      const imageAttr = meta.image.replace(/&/g, "&amp;");
      return `${pre}${imageAttr}${post}`;
    },
  );
}

export function getProductCardIndex(): Map<string, ProductCardMeta> {
  if (cardIndex) {
    return cardIndex;
  }

  cardIndex = new Map();
  const mainHome = path.join(THEME_MIRROR_DIR, "main.html");
  if (fs.existsSync(mainHome)) {
    scanHtmlForCards(fs.readFileSync(mainHome, "utf8"), cardIndex);
  }
  if (fs.existsSync(COLLECTIONS_DIR)) {
    for (const name of fs.readdirSync(COLLECTIONS_DIR)) {
      if (!name.endsWith(".html")) continue;
      scanHtmlForCards(
        fs.readFileSync(path.join(COLLECTIONS_DIR, name), "utf8"),
        cardIndex,
      );
    }
  }
  return cardIndex;
}

export function productMirrorIsStub(handle: string): boolean {
  const filePath = path.join(PRODUCTS_DIR, `${handle}-main.html`);
  if (!fs.existsSync(filePath)) {
    return false;
  }
  const head = fs.readFileSync(filePath, "utf8").slice(0, 80);
  return head.includes(PRODUCT_STUB_MARKER);
}

function renderProductStubHtml(
  handle: string,
  meta: ProductCardMeta,
): string {
  const title = escapeHtml(meta.title);
  const image = escapeHtml(meta.image);
  const description = escapeHtml(
    `Custom ${meta.title} from Printing Hub — premium print quality, file review before production, and delivery across Pakistan. Share your design on WhatsApp for pricing, MOQ, and lead time.`,
  );
  const shipping = escapeHtml(
    "We offer fast, eco-friendly shipping on all orders. Returns accepted within 14 days in original condition. Customer satisfaction is our priority—contact us for hassle-free support.",
  );

  return `${PRODUCT_STUB_MARKER}
<div id="shopify-section-stub-breadcrumbs" class="shopify-section">
<div class="section-breadcrumb page-width page-width--fixed section--padding" style="--section-padding-top: 20px;--section-padding-bottom: 20px;">
<nav class="breadcrumbs flex items-center justify-start" role="navigation" aria-label="breadcrumbs">
<a href="/" title="Home" class="reversed-link">Home</a><span aria-hidden="true" class="breadcrumbs--sep"></span>
<a href="/collections/all" class="reversed-link">Shop All</a><span aria-hidden="true" class="breadcrumbs--sep breadcrumbs--sep-last"></span>
<span class="breadcrumbs--last text-subtext">${title}</span>
</nav>
</div>
</div>
<div id="shopify-section-stub-main" class="shopify-section">
<product-info id="MainProduct-stub" data-product-handle="${escapeHtml(handle)}" data-product-title="${title}" data-url="/products/${escapeHtml(handle)}" class="section block section-main-product page-width section--padding use-color-scheme-in-container">
<div class="product flex flex-wrap product--large product--vertical-carousel product--media-has-1 theme-radius color-scheme-2">
<div class="product__media-wrapper block w-full relative">
<media-gallery class="product__media-gallery block relative" data-media-layout="vertical-carousel">
<div class="product__media-gallery-viewer blocks-radius">
<div class="product__media-item swiper-slide">
<div class="product__media-item-container relative flex overflow-hidden blocks-radius media-type-image" style="--aspect-ratio: 1.0;">
<div class="block product__media media-wrapper">
<img src="${image}" alt="${title}" width="1200" height="1200" loading="eager" class="product-card__image--main">
</div>
</div>
</div>
</div>
</media-gallery>
</div>
<div class="product__info-wrapper block w-full">
<div class="product__info-container sticky-element">
<div class="product__blocks accordion-parent">
<div class="product__block product__block--title" data-block-id="title"><h1 class="product__title h1">${title}</h1></div>
<div class="product__block product__block--collapsible_tab" data-block-id="collapsible-row-1">
<details class="accordion-details" is="accordion-group">
<summary class="accordion-details__summary flex items-center justify-between"><h2 class="h4 inline-richtext">Product Description</h2></summary>
<div class="accordion-details__content rte text-subtext"><p>${description}</p></div>
</details>
</div>
<div class="product__block product__block--collapsible_tab" data-block-id="collapsible-row-3">
<details class="accordion-details" is="accordion-group">
<summary class="accordion-details__summary flex items-center justify-between"><h2 class="h4 inline-richtext">Shipping &amp; Return</h2></summary>
<div class="accordion-details__content rte text-subtext"><p>${shipping}</p></div>
</details>
</div>
</div>
</div>
</div>
</div>
</product-info>
</div>`;
}

/** Replace old minimal stubs with the current unified product layout. */
export function upgradeStubMirrorIfLegacy(handle: string): boolean {
  if (!productMirrorIsStub(handle)) {
    return false;
  }
  const filePath = path.join(PRODUCTS_DIR, `${handle}-main.html`);
  const html = fs.readFileSync(filePath, "utf8");
  if (html.includes("product__blocks accordion-parent")) {
    return false;
  }
  return buildAndWriteProductStub(handle);
}

/** Write a local mirror from collection card data (no live Shopify fetch). */
export function buildAndWriteProductStub(handle: string): boolean {
  const index = getProductCardIndex();
  const meta = index.get(handle);
  const title = meta?.title ?? humanizeHandle(handle);
  const image = meta?.image ?? "";

  fs.mkdirSync(PRODUCTS_DIR, { recursive: true });
  const filePath = path.join(PRODUCTS_DIR, `${handle}-main.html`);
  fs.writeFileSync(
    filePath,
    renderProductStubHtml(handle, { title, image }),
    "utf8",
  );
  return true;
}