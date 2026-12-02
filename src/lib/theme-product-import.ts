import * as cheerio from "cheerio";
import fs from "fs";
import path from "path";

import { rewriteLocalCatalogImages } from "@/lib/local-catalog-images";
import {
  buildAndWriteProductStub,
  productMirrorIsStub,
} from "@/lib/theme-product-stub";
import { normalizeShopifyCdnHosts } from "@/lib/theme-mirror";

const SHOPIFY_MIRROR_HOST =
  process.env.SHOPIFY_MIRROR_HOST?.trim() || "printinghub.pk";

const ENABLE_RUNTIME_PRODUCT_FETCH =
  process.env.ENABLE_RUNTIME_PRODUCT_FETCH === "1" ||
  process.env.ENABLE_RUNTIME_PRODUCT_FETCH === "true";

const USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const HANDLE_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

const PRODUCTS_DIR = path.join(
  process.cwd(),
  "reference",
  "shopify",
  "products",
);

export function isValidProductHandle(handle: string): boolean {
  return HANDLE_PATTERN.test(handle);
}

function productMirrorPath(handle: string): string {
  return path.join(PRODUCTS_DIR, `${handle}-main.html`);
}

export function productMirrorExists(handle: string): boolean {
  return fs.existsSync(productMirrorPath(handle));
}

function stripProductMainHtml(html: string): string {
  let inner = html
    .replace(/\sdata-cursor-ref="[^"]*"/g, "")
    .replace(/\bsrc="\/\//g, 'src="https://')
    .replace(/\bhref="\/\//g, 'href="https://')
    .replace(/srcset="\/\//g, 'srcset="https://');
  inner = inner.replace(
    /<script[^>]+src="[^"]+"[^>]*>\s*<\/script>\s*/g,
    "",
  );
  return inner;
}

async function fetchStoreProductHtml(handle: string): Promise<string | null> {
  const url = `https://${SHOPIFY_MIRROR_HOST}/products/${handle}`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT },
        next: { revalidate: 0 },
      });
      if (res.status === 429) {
        await new Promise((r) => setTimeout(r, 4000 * (attempt + 1)));
        continue;
      }
      if (!res.ok) {
        return null;
      }
      return await res.text();
    } catch {
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      }
    }
  }
  return null;
}

async function tryFetchAndSaveFullMirror(handle: string): Promise<boolean> {
  const html = await fetchStoreProductHtml(handle);
  if (!html) {
    return false;
  }

  const $ = cheerio.load(html);
  const main = $("#MainContent");
  if (!main.length) {
    return false;
  }

  const inner = stripProductMainHtml(
    main
      .children()
      .toArray()
      .map((el) => $.html(el))
      .join(""),
  );

  const localized = rewriteLocalCatalogImages(normalizeShopifyCdnHosts(inner));

  fs.mkdirSync(PRODUCTS_DIR, { recursive: true });
  fs.writeFileSync(productMirrorPath(handle), localized, "utf8");
  return true;
}

/**
 * Ensure `reference/shopify/products/{handle}-main.html` exists.
 * Uses collection card data by default (no live fetch). Set
 * `ENABLE_RUNTIME_PRODUCT_FETCH=true` to upgrade stubs from Shopify when possible.
 */
export async function ensureThemeProductMirror(
  handle: string,
): Promise<boolean> {
  if (!isValidProductHandle(handle)) {
    return false;
  }

  if (productMirrorExists(handle) && !productMirrorIsStub(handle)) {
    return true;
  }

  if (ENABLE_RUNTIME_PRODUCT_FETCH) {
    try {
      if (await tryFetchAndSaveFullMirror(handle)) {
        return true;
      }
    } catch {
      /* fall through to stub */
    }
  }

  if (!productMirrorExists(handle) || productMirrorIsStub(handle)) {
    try {
      buildAndWriteProductStub(handle);
    } catch {
      return false;
    }
  }

  return productMirrorExists(handle);
}