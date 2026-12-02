import fs from "fs";
import path from "path";

import { localCatalogAssetExists } from "@/lib/local-catalog-images";

type HandleImageMap = Record<string, string>;

let cached: HandleImageMap | null = null;

function loadHandleImageMap(): HandleImageMap {
  if (cached) {
    return cached;
  }
  const mapPath = path.join(
    process.cwd(),
    "src/data/product-handle-images.json",
  );
  if (!fs.existsSync(mapPath)) {
    cached = {};
    return cached;
  }
  cached = JSON.parse(fs.readFileSync(mapPath, "utf8")) as HandleImageMap;
  return cached;
}

const PRODUCT_MIRROR_GALLERY_IMG_RE =
  /class="product__media[\s\S]*?<img[^>]*\bsrc="([^"]+)"/;

function preferCatalogWebp(publicPath: string): string {
  if (!publicPath || !localCatalogAssetExists(publicPath)) {
    return "";
  }
  const webp = publicPath.replace(/\.jpe?g$/i, ".webp");
  if (localCatalogAssetExists(webp)) {
    return webp;
  }
  return publicPath;
}

function resolveFromProductMirror(handle: string): string {
  const filePath = path.join(
    process.cwd(),
    "reference",
    "shopify",
    "products",
    `${handle}-main.html`,
  );
  if (!fs.existsSync(filePath)) {
    return "";
  }
  const html = fs.readFileSync(filePath, "utf8");
  const src = html.match(PRODUCT_MIRROR_GALLERY_IMG_RE)?.[1]?.trim() ?? "";
  if (!src || src.includes("printing-hub-logo")) {
    return "";
  }
  if (src.startsWith("/catalog/")) {
    return preferCatalogWebp(src);
  }
  return "";
}

/** Catalog hero for Shopify products that only have placeholder art in the mirror. */
export function resolveProductHandleCatalogImage(handle: string): string {
  const map = loadHandleImageMap();
  const local = map[handle];
  if (local) {
    const resolved = preferCatalogWebp(local);
    if (resolved) {
      return resolved;
    }
  }
  return resolveFromProductMirror(handle);
}