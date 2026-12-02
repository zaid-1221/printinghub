import fs from "fs";
import path from "path";

import { rewriteLocalCatalogImages } from "@/lib/local-catalog-images";
import { resolveProductHandleCatalogImage } from "@/lib/product-handle-images";
import { expandAllCollectionProductGrid } from "@/lib/collection-product-cards";
import {
  optimizeMirrorImageLoading,
  preferCatalogWebpUrls,
} from "@/lib/theme-performance";
import {
  hydrateStubProductImage,
  upgradeStubMirrorIfLegacy,
} from "@/lib/theme-product-stub";

export type { FoxThemeTemplate } from "@/lib/theme-performance";
export {
  filterThemeScriptUrls,
  filterThemeStyleLinks,
} from "@/lib/theme-performance";

const THEME_MIRROR_DIR = path.join(process.cwd(), "reference", "shopify");
const COLLECTIONS_DIR = path.join(THEME_MIRROR_DIR, "collections");
const PAGES_DIR = path.join(THEME_MIRROR_DIR, "pages");
const PRODUCTS_DIR = path.join(THEME_MIRROR_DIR, "products");

/** Any handle with `reference/shopify/products/{handle}-main.html`. */
export type ThemeProductSlug = string;

const REFERENCED_PRODUCT_HANDLE_RE =
  /(?:href|data-product-url)="\/products\/([^"?#]+)"/g;

/** Handles linked from mirrored collection / home HTML (for static params). */
export function listReferencedProductHandles(): string[] {
  const handles = new Set<string>();
  const scanFile = (filePath: string) => {
    if (!fs.existsSync(filePath)) return;
    const text = fs.readFileSync(filePath, "utf8");
    for (const match of text.matchAll(REFERENCED_PRODUCT_HANDLE_RE)) {
      const handle = match[1];
      if (handle && /^[a-z0-9][a-z0-9-]*$/.test(handle)) {
        handles.add(handle);
      }
    }
  };

  const mainHome = path.join(THEME_MIRROR_DIR, "main.html");
  scanFile(mainHome);
  if (fs.existsSync(COLLECTIONS_DIR)) {
    for (const name of fs.readdirSync(COLLECTIONS_DIR)) {
      if (name.endsWith(".html")) {
        scanFile(path.join(COLLECTIONS_DIR, name));
      }
    }
  }
  return [...handles].sort();
}

export function listThemeProductSlugs(): string[] {
  if (!fs.existsSync(PRODUCTS_DIR)) {
    return [];
  }
  return fs
    .readdirSync(PRODUCTS_DIR)
    .filter((name) => name.endsWith("-main.html"))
    .map((name) => name.replace(/-main\.html$/, ""))
    .sort();
}

/** @deprecated Use {@link listThemeProductSlugs}. */
export const MIRROR_PRODUCT_SLUGS: readonly string[] = listThemeProductSlugs();

export function isThemeProductSlug(
  handle: string,
): handle is ThemeProductSlug {
  return fs.existsSync(path.join(PRODUCTS_DIR, `${handle}-main.html`));
}

export type StorefrontPageSlug = "contact-us";

const MIRROR_PAGE_SLUGS: readonly StorefrontPageSlug[] = ["contact-us"];

export type ThemeCollectionSlug =
  | "business-corporate"
  | "pen"
  | "notebook"
  | "calendar"
  | "booklet"
  | "wallet"
  | "business-cards"
  | "usb"
  | "keychain"
  | "paper-bag"
  | "envelope"
  | "bottle"
  | "cap"
  | "nikahnama"
  | "favor-bags"
  | "wax-seals-and-stamps"
  | "acrylic-wedding-cards"
  | "budget-friendly-cards"
  | "menu-cards"
  | "bid-boxes"
  | "acrylic-boxes"
  | "e-cards"
  | "corrugated-box"
  | "magnet-box"
  | "shopping-bags"
  | "labels"
  | "flyers"
  | "premium-wedding-cards"
  | "luxury-envelopes"
  | "stickers"
  | "polaroid"
  | "mugs"
  | "packaging-solutions"
  | "wedding"
  | "all";

export const MIRROR_COLLECTION_SLUGS: readonly ThemeCollectionSlug[] = [
  "business-corporate",
  "pen",
  "notebook",
  "calendar",
  "booklet",
  "wallet",
  "business-cards",
  "usb",
  "keychain",
  "paper-bag",
  "envelope",
  "bottle",
  "cap",
  "nikahnama",
  "favor-bags",
  "wax-seals-and-stamps",
  "acrylic-wedding-cards",
  "budget-friendly-cards",
  "menu-cards",
  "bid-boxes",
  "acrylic-boxes",
  "e-cards",
  "corrugated-box",
  "magnet-box",
  "shopping-bags",
  "labels",
  "flyers",
  "premium-wedding-cards",
  "luxury-envelopes",
  "stickers",
  "polaroid",
  "mugs",
  "packaging-solutions",
  "wedding",
  "all",
];

const PRINTING_HUB_LOGO = "/printing-hub-logo.png";

export function readThemeMirrorPart(
  part: "header" | "main" | "footer" | "styles" | "color-schemes" | "scripts",
): string {
  const fileMap: Record<string, string> = {
    header: "header.html",
    main: "main.html",
    footer: "footer.html",
    styles: "styles.html",
    "color-schemes": "color-schemes.css",
    scripts: "scripts.txt",
  };
  return fs.readFileSync(path.join(THEME_MIRROR_DIR, fileMap[part]), "utf8");
}

export function readThemeCollectionMain(
  slug: ThemeCollectionSlug,
): string {
  if (!MIRROR_COLLECTION_SLUGS.includes(slug)) {
    throw new Error(`Unknown theme collection mirror: ${slug}`);
  }
  const filePath = path.join(COLLECTIONS_DIR, `${slug}-main.html`);
  let html = fs.readFileSync(filePath, "utf8");
  if (slug === "all") {
    html = expandAllCollectionProductGrid(html);
  }
  return moveCollectionListSliderToEnd(sanitizeThemeMirrorHtml(html));
}

export function readStorefrontPageMain(slug: StorefrontPageSlug): string {
  if (!MIRROR_PAGE_SLUGS.includes(slug)) {
    throw new Error(`Unknown theme page mirror: ${slug}`);
  }
  const filePath = path.join(PAGES_DIR, `${slug}-main.html`);
  const html = fs.readFileSync(filePath, "utf8");
  return sanitizeThemeMirrorHtml(html);
}

const CORPORATE_CATEGORY_SLIDER_SOURCE = path.join(
  COLLECTIONS_DIR,
  "pen-main.html",
);

const COLLECTION_LIST_SLIDER_OPEN =
  /<section[^>]*\bsection-collection-list-slider\b[^>]*>/i;

let cachedCorporateCategorySlider: string | null = null;

/** Full `<section class="section-collection-list-slider">…</section>` block, if present. */
export function extractCollectionListSliderSection(html: string): string | null {
  const openMatch = html.match(COLLECTION_LIST_SLIDER_OPEN);
  if (!openMatch || openMatch.index === undefined) {
    return null;
  }

  const start = openMatch.index;
  const afterOpen = start + openMatch[0].length;
  const closeIdx = html.indexOf("</section>", afterOpen);
  if (closeIdx === -1) {
    return null;
  }

  return html.slice(start, closeIdx + "</section>".length);
}

function readCorporateCategoryCarouselSection(): string {
  if (cachedCorporateCategorySlider !== null) {
    return cachedCorporateCategorySlider;
  }
  if (!fs.existsSync(CORPORATE_CATEGORY_SLIDER_SOURCE)) {
    cachedCorporateCategorySlider = "";
    return cachedCorporateCategorySlider;
  }
  const raw = fs.readFileSync(CORPORATE_CATEGORY_SLIDER_SOURCE, "utf8");
  const section = extractCollectionListSliderSection(raw);
  cachedCorporateCategorySlider = section
    ? sanitizeThemeMirrorHtml(section)
    : "";
  return cachedCorporateCategorySlider;
}

export function readThemeProductMain(slug: ThemeProductSlug): string {
  if (!isThemeProductSlug(slug)) {
    throw new Error(`Unknown theme product mirror: ${slug}`);
  }
  const filePath = path.join(PRODUCTS_DIR, `${slug}-main.html`);
  upgradeStubMirrorIfLegacy(slug);
  const html = hydrateStubProductImage(
    fs.readFileSync(filePath, "utf8"),
    slug,
  );
  const main = sanitizeThemeMirrorHtml(html);
  const carousel = readCorporateCategoryCarouselSection();
  if (!carousel) {
    return main;
  }
  return `${main.trimEnd()}\n${carousel}`;
}

/** Strip editor attrs; protocol-relative CDN URLs → https. */
export function sanitizeThemeMirrorHtml(html: string): string {
  return html
    .replace(/\sdata-cursor-ref="[^"]*"/g, "")
    .replace(/\bsrc="\/\//g, 'src="https://')
    .replace(/\bhref="\/\//g, 'href="https://')
    .replace(/srcset="\/\//g, 'srcset="https://');
}

/** Category icon carousel: render after main collection content (above site footer). */
export function moveCollectionListSliderToEnd(html: string): string {
  const section = extractCollectionListSliderSection(html);
  if (!section) {
    return html;
  }
  const openMatch = html.match(COLLECTION_LIST_SLIDER_OPEN);
  if (!openMatch || openMatch.index === undefined) {
    return html;
  }
  const start = openMatch.index;
  const end = start + section.length;
  const without = html.slice(0, start) + html.slice(end);
  return `${without.trimEnd()}\n${section}`;
}

export function themeScriptUrls(): string[] {
  return normalizeShopifyCdnHosts(readThemeMirrorPart("scripts"))
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((url) => (url.startsWith("//") ? `https:${url}` : url));
}

/** Theme “Pages” handles → routes we already ship in this app. */
const LOCAL_PAGE_ALIASES: Record<string, string> = {
  "/pages/about-us": "/about",
  "/pages/contact-us": "/contact-us",
  "/pages/faq": "/faq",
};

function localizeStorefrontPath(pathWithQuery: string): string {
  const [pathname, ...rest] = pathWithQuery.split("?");
  const path = pathname?.replace(/\/+$/, "") || "/";
  const normalized = path === "" ? "/" : path;
  const local = LOCAL_PAGE_ALIASES[normalized] ?? normalized;
  return rest.length ? `${local}?${rest.join("?")}` : local;
}

const BROKEN_SHOPIFY_IMAGE_SRC = /\bsrc="\?v=[^"]*"/i;
const FAVORITE_PRODUCT_SLIDE_RE =
  /<div class="swiper-slide" data-index="(\d+)">([\s\S]*?)(?=<div class="swiper-slide" data-index=|<\/div>\s*<\/div>\s*<(?:quick-view-modal|div class="favorite-products__))/g;

/**
 * Favorite-products lifestyle panels kept `?v=` URLs after catalog mirroring stripped CDN paths.
 * Reuse each slide's product hero from `/catalog/...`.
 */
export function repairFavoriteProductsLifestyleImages(html: string): string {
  const open = html.indexOf("<favorite-products");
  if (open === -1) return html;
  const close = html.indexOf("</favorite-products>", open);
  if (close === -1) return html;
  const closeEnd = close + "</favorite-products>".length;

  let section = html.slice(open, closeEnd);
  const productsStart = section.indexOf("favorite-products__products");
  const productsEnd = section.indexOf("favorite-products__testimonials");
  if (productsStart === -1 || productsEnd === -1) return html;

  const productsChunk = section.slice(productsStart, productsEnd);
  const slideSrc = new Map<string, string>();
  for (const match of productsChunk.matchAll(FAVORITE_PRODUCT_SLIDE_RE)) {
    const idx = match[1];
    const slideHtml = match[2];
    const img = slideHtml.match(
      /product-card__image--main[\s\S]*?<img[^>]*\bsrc="(\/catalog\/[^"?]+)"/i,
    );
    if (img?.[1]) {
      slideSrc.set(idx, img[1]);
    }
  }

  if (!slideSrc.size || !BROKEN_SHOPIFY_IMAGE_SRC.test(section)) return html;

  const lifestylePicture =
    /(<picture class="(?:media media-wrapper|media-wrapper) block w-full h-full"><img)([^>]*)(>)/gi;

  const patchSlideLifestyle = (slideHtml: string, idx: string) => {
    const src = slideSrc.get(idx);
    if (!src || !BROKEN_SHOPIFY_IMAGE_SRC.test(slideHtml)) {
      return slideHtml;
    }
    return slideHtml.replace(
      lifestylePicture,
      (match, head: string, attrs: string, tail: string) => {
        if (!BROKEN_SHOPIFY_IMAGE_SRC.test(attrs)) {
          return match;
        }
        let next = attrs.replace(BROKEN_SHOPIFY_IMAGE_SRC, `src="${src}"`);
        next = next.replace(/\s+srcset="[^"]*"/gi, "");
        next = next.replace(/\s+is="image-lazy"/gi, "");
        return `${head}${next}${tail}`;
      },
    );
  };

  section = section.replace(
    FAVORITE_PRODUCT_SLIDE_RE,
    (full, idx: string, slideHtml: string) =>
      `<div class="swiper-slide" data-index="${idx}">${patchSlideLifestyle(slideHtml, idx)}`,
  );

  const mediaStart = section.indexOf("favorite-products__media");
  if (mediaStart !== -1) {
    const mediaEnd = section.indexOf("</favorite-products>", mediaStart);
    const mediaChunk = section.slice(mediaStart, mediaEnd);
    const fixedMedia = mediaChunk.replace(
      /<div class="swiper-slide" data-index="(\d+)">([\s\S]*?)(?=<div class="swiper-slide" data-index=|<\/div>\s*<\/div>\s*<\/div>\s*<\/favorite-products>)/g,
      (full, idx: string, slideHtml: string) =>
        `<div class="swiper-slide" data-index="${idx}">${patchSlideLifestyle(slideHtml, idx)}`,
    );
    section = section.slice(0, mediaStart) + fixedMedia + section.slice(mediaEnd);
  }

  return html.slice(0, open) + section + html.slice(closeEnd);
}

const PRODUCT_CARD_COLUMN_RE =
  /<div class="f-column product-column">[\s\S]*?<\/quick-view-modal>/g;
const PRODUCT_CARD_PAYLOAD_RE =
  /view-event-payload='\{"product":\{"id":\d+,"title":"([^"]*)","handle":"([^"]+)"/;
const PRODUCT_CARD_PLACEHOLDER_INNER_RE =
  /(<div class="product-card__image product-card__image--main"[^>]*>)\s*<svg class="placeholder-svg"[\s\S]*?<\/svg>\s*(<\/div>)/i;

/** Mirror HTML with no Shopify media uses theme placeholder SVG — swap in local catalog heroes. */
export function repairProductCardPlaceholderSvg(html: string): string {
  if (!html.includes("placeholder-svg")) {
    return html;
  }

  return html.replace(PRODUCT_CARD_COLUMN_RE, (card) => {
    if (!card.includes("placeholder-svg")) {
      return card;
    }
    const meta = card.match(PRODUCT_CARD_PAYLOAD_RE);
    if (!meta) {
      return card;
    }
    const title = meta[1] ?? "";
    const handle = meta[2] ?? "";
    const src = resolveProductHandleCatalogImage(handle);
    if (!src) {
      return card;
    }
    const safeTitle = title.replace(/"/g, "&quot;");
    const img = `<img alt="${safeTitle}" class="motion-reduce" height="1080" loading="lazy" src="${src}" width="1080"/>`;
    return card.replace(
      PRODUCT_CARD_PLACEHOLDER_INNER_RE,
      `$1${img}$2`,
    );
  });
}

/** Theme + mirrored Shopify assets are served from this app under /cdn/ (see sync-theme-assets). */
export function normalizeShopifyCdnHosts(html: string): string {
  return html
    .replace(/https:\/\/printinghub\.pk\/\/printinghub\.pk/g, "/cdn/")
    .replace(/https?:\/\/printinghub\.pk\/cdn\//gi, "/cdn/")
    .replace(/\/\/printinghub\.pk\/cdn\//gi, "/cdn/");
}

/** Protocol-relative assets → https; nav stays on this site (not printinghub.pk). */
export function rewriteThemeLinks(html: string): string {
  let htmlOut = normalizeShopifyCdnHosts(html).replace(/\bsrc="\/\//g, 'src="https://');

  htmlOut = htmlOut.replace(
    /\b(href|action)="https?:\/\/printinghub\.pk([^"#]*)/gi,
    (_match, attr: string, rest: string) => {
      if (/\/cdn\//.test(rest)) {
        const path = rest.startsWith("/") ? rest.split("?")[0] : `/${rest.split("?")[0]}`;
        return `${attr}="${path}"`;
      }
      const path = rest.startsWith("/") ? rest : `/${rest}`;
      return `${attr}="${localizeStorefrontPath(path)}"`;
    },
  );

  htmlOut = htmlOut.replace(
    /\b(href|action)="(\/(?:pages|collections|products|cart|account|search|policies)[^"#]*)"/gi,
    (_match, attr: string, path: string) =>
      `${attr}="${localizeStorefrontPath(path)}"`,
  );

  return optimizeMirrorImageLoading(
    preferCatalogWebpUrls(
      repairProductCardPlaceholderSvg(
        repairFavoriteProductsLifestyleImages(rewriteLocalCatalogImages(htmlOut)),
      ),
    ),
  );
}

const MIRROR_STORE_LOGO_URL =
  /(?:https?:)?\/\/printinghub\.pk\/cdn\/shop\/files\/(?:printing-hub-logo|printing-hub-logo)\.png[^"\s]*/gi;
const MIRROR_STORE_FOOTER_LOGO_URL =
  /(?:https?:)?\/\/printinghub\.pk\/cdn\/shop\/files\/(?:printing-hub-footer-logo|printing-hub-footer-logo)[^"\s]*/gi;

/** Swap mirrored CDN logos for local assets; keep Printing Hub name for SEO. */
export function applyPrintingHubBranding(html: string): string {
  return html
    .replace(MIRROR_STORE_LOGO_URL, PRINTING_HUB_LOGO)
    .replace(MIRROR_STORE_FOOTER_LOGO_URL, PRINTING_HUB_LOGO)
    .replace(/\balt="Printing Hub"/gi, 'alt="Printing Hub"')
    .replace(/"name": "My Store"/g, '"name": "Printing Hub"');
}

/** Move primary nav into the top row: logo → menu → search → utilities. */
export function reorderThemeHeaderNav(html: string): string {
  const navRegex =
    /<div class="header__navigation\b[\s\S]*?<\/nav>\s*<\/div>/;
  const match = html.match(navRegex);
  if (!match || html.includes("header__navigation--inline")) {
    return html;
  }

  const nav = match[0].replace(
    'class="header__navigation',
    'class="header__navigation header__navigation--inline',
  );

  return html
    .replace(navRegex, "")
    .replace(/(<\/h1>)(\s*<div class="header__search)/, `$1${nav}$2`);
}

/** Header top bar + mobile drawer; account UI elsewhere may remain. */
export function removeAccountFromHeader(html: string): string {
  return html.replace(
    /<shopify-account\b[^>]*>[\s\S]*?<\/shopify-account>\s*/g,
    "",
  );
}

/** Header utilities only; footer link stays. */
export function removeFindAStoreFromHeader(html: string): string {
  return html
    .replace(
      /<a aria-label="Find a Store" class="cusstom-button[^"]*" href="\/pages\/find-a-store">[\s\S]*?<\/a>\s*/g,
      "",
    )
    .replace(
      /<a class="cusstom-button flex items-center gap-2" href="\/pages\/find-a-store">[\s\S]*?<\/a>\s*/g,
      "",
    );
}

/** Top nav + mobile drawer only; footer catalogue links stay. */
export function removeCatalogueFromHeaderNav(html: string): string {
  return html
    .replace(
      /<li class="inline-flex items-center"><a class="menu__item[^"]*" href="[^"]*"><span class="reversed-link">Catalogue<\/span><\/a><\/li>\s*/g,
      "",
    )
    .replace(
      /<li class="menu-drawer__item"><a class="menu-drawer__item-link[^"]*" href="[^"]*">[\s\S]*?Download Catalogue[\s\S]*?<\/a><\/li>\s*/g,
      "",
    );
}

/** Top nav + mobile drawer only; footer “About US” link stays. */
export function removeAboutUsFromHeaderNav(html: string): string {
  return html
    .replace(
      /<li class="inline-flex items-center"><a class="menu__item[^"]*" href="\/pages\/about-us"><span class="reversed-link">About Us<\/span><\/a><\/li>\s*/g,
      "",
    )
    .replace(
      /<li class="menu-drawer__item"><a class="menu-drawer__item-link[^"]*" href="\/pages\/about-us">[\s\S]*?<\/a><\/li>\s*/g,
      "",
    );
}

/** Prevent theme header.js from navigating away when summary is clicked (local mirror). */
const FAQ_NAV_DESKTOP = `<li class="inline-flex items-center"><a class="menu__item flex relative z-2 font-navigation" href="/faq"><span class="reversed-link">FAQ</span></a></li>`;

const FAQ_NAV_DRAWER = `<li class="menu-drawer__item"><a class="menu-drawer__item-link menu-drawer__item-link-heading flex items-center justify-between" href="/faq">
<span class="relative"><span class="">FAQ</span></span>
</a></li>`;

/** Mobile drawer: inline accordion (drop theme slide-submenu custom element). */
export function enableMobileMenuInlineAccordion(html: string): string {
  return html
    .replace(
      /<details is="menu-drawer-details" level="top">/g,
      '<details class="ip-menu-drawer-acc" level="top">',
    )
    .replace(
      /<div class="menu-drawer__submenu absolute z-1 flex flex-col w-full h-full"/g,
      '<div class="menu-drawer__submenu ip-menu-drawer-acc__panel"',
    );
}

/** Mobile drawer social row only (footer icons unchanged). */
export function removePinterestFromMenuDrawer(html: string): string {
  return html.replace(
    /<li class="social__item inline-flex">\s*<a class="social__link inline-flex" href="[^"]*pinterest[^"]*">[\s\S]*?<\/li>\s*/gi,
    "",
  );
}

/** Primary nav + mobile drawer FAQ links (footer uses SiteFooter). */
export function injectFaqNavLinks(html: string): string {
  return html
    .replace(
      `<li class="inline-flex items-center"><a class="menu__item flex relative z-2 font-navigation" href="/pages/contact-us"><span class="reversed-link">Appointment</span></a></li>`,
      `${FAQ_NAV_DESKTOP}<li class="inline-flex items-center"><a class="menu__item flex relative z-2 font-navigation" href="/pages/contact-us"><span class="reversed-link">Appointment</span></a></li>`,
    )
    .replace(
      `<li class="menu-drawer__item"><a class="menu-drawer__item-link menu-drawer__item-link-heading flex items-center justify-between" href="/pages/contact-us">`,
      `${FAQ_NAV_DRAWER}<li class="menu-drawer__item"><a class="menu-drawer__item-link menu-drawer__item-link-heading flex items-center justify-between" href="/pages/contact-us">`,
    );
}

export function rewriteThemeHeader(html: string): string {
  const branded = enableMobileMenuInlineAccordion(
    removePinterestFromMenuDrawer(
    injectFaqNavLinks(
      removeFindAStoreFromHeader(
        removeAccountFromHeader(
          removeAboutUsFromHeaderNav(
            removeCatalogueFromHeaderNav(applyPrintingHubBranding(html)),
          ),
        ),
      ),
    ),
  ))
  .replace(/<script\b[^>]*\bsrc="[^"]*\/header\.js[^"]*"[^>]*>\s*<\/script>/gi, "")
    .replace(/<script\b[^>]*\bsrc="[^"]*\/search\.js[^"]*"[^>]*>\s*<\/script>/gi, "")
    .replace(/\sdata-link="[^"]*"/g, "")
    .replace(
      /placeholder="What are you looking for\?"/g,
      'placeholder="Search…"',
    )
    .replace(/\bsrc="https:\/printing-hub-logo\.png"/g, `src="${PRINTING_HUB_LOGO}"`)
    .replace(
      /icon-shopping-bag icon--large icon--thick/g,
      "icon-shopping-bag icon--medium icon--regular icon--stroke-scalable",
    )
    .replace(/\saria-controls="CartDrawer"/gi, "")
    .replace(
      /<div class="fixed-overlay fixed-overlay--header-section[^"]*"><\/div>\s*/gi,
      "",
    )
    .replace(/data-collapse-on-scroll="true"/g, 'data-collapse-on-scroll="false"')
    .replace(
      /<menu-drawer class="menu-drawer /,
      '<menu-drawer class="menu-drawer menu-drawer--accordion ',
    );

  const reordered = reorderThemeHeaderNav(branded);
  return rewriteThemeLinks(reordered);
}

export function rewriteThemeFooter(html: string): string {
  return rewriteThemeLinks(applyPrintingHubBranding(html));
}