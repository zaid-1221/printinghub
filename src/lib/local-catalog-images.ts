import fs from "fs";
import path from "path";

type CatalogImageMap = Record<string, string>;

let cachedMap: CatalogImageMap | null = null;

const SHOPIFY_FILENAME_RE =
  /(?:https?:)?\/\/printinghub\.pk\/cdn\/shop\/(?:files|collections)\/([^"'?\s&]+)|https:\/\/cdn\.shopify\.com\/s\/files\/[^/]+\/files\/([^"'?\s&]+)/i;

function loadCatalogImageMap(): CatalogImageMap {
  if (cachedMap) {
    return cachedMap;
  }
  const mapPath = path.join(process.cwd(), "src/data/catalog-image-map.json");
  if (!fs.existsSync(mapPath)) {
    cachedMap = {};
    return cachedMap;
  }
  cachedMap = JSON.parse(fs.readFileSync(mapPath, "utf8")) as CatalogImageMap;
  return cachedMap;
}

function lookupLocalAsset(filename: string, map: CatalogImageMap): string | null {
  const decoded = decodeURIComponent(filename);
  return (
    map[filename] ??
    map[filename.toLowerCase()] ??
    map[decoded] ??
    map[decoded.toLowerCase()] ??
    null
  );
}

/** True when the mapped path exists under `public/`. */
export function localCatalogAssetExists(publicPath: string): boolean {
  if (!publicPath || !publicPath.startsWith("/")) {
    return false;
  }
  const rel = publicPath.replace(/^\//, "");
  return fs.existsSync(path.join(process.cwd(), "public", rel));
}

/** Map a Shopify CDN basename to a local `/catalog/...` path, or null if unmapped or missing on disk. */
export function resolveShopifyImageFilename(filename: string): string | null {
  const map = loadCatalogImageMap();
  const local = lookupLocalAsset(filename, map);
  if (!local || !localCatalogAssetExists(local)) {
    return null;
  }
  return local;
}

/** Resolve a remote product/collection image URL to a local public path, or `""` when unavailable. */
export function resolveShopifyImageUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith("/catalog/") && localCatalogAssetExists(trimmed)) {
    return trimmed;
  }
  if (
    trimmed.startsWith("/printing-hub-logo") &&
    localCatalogAssetExists(trimmed)
  ) {
    return trimmed;
  }
  const match = trimmed.match(SHOPIFY_FILENAME_RE);
  const filename = match?.[1] ?? match?.[2];
  if (!filename) {
    return "";
  }
  return resolveShopifyImageFilename(filename) ?? "";
}

function markCatalogImgLoaded(imgTag: string): string {
  if (/\bclass="[^"]*\bloaded\b/i.test(imgTag)) {
    return imgTag;
  }
  if (/\bclass="([^"]*)"/i.test(imgTag)) {
    return imgTag.replace(/\bclass="([^"]*)"/i, 'class="$1 loaded"');
  }
  return imgTag.replace(/^<img\b/i, '<img class="loaded"');
}

/** Theme `image-lazy` removes `.loading` from wrappers; native `/catalog/` imgs need the same. */
export function repairCatalogImageLoadingState(html: string): string {
  return html.replace(
    /(\bclass="[^"]*(?:media-wrapper|product-card__image)[^"]*)\bloading\b([^"]*"[^>]*>)\s*(<img\b[^>]*\bsrc="\/catalog\/[^"]+"[^>]*>)/gi,
  (_full, classOpen: string, classClose: string, imgTag: string) =>
      `${classOpen}loaded${classClose}${markCatalogImgLoaded(imgTag)}`,
  );
}

/** Replace legacy Shopify CDN product/collection image URLs with `/public/catalog` assets only. */
export function rewriteLocalCatalogImages(html: string): string {
  const map = loadCatalogImageMap();
  if (!Object.keys(map).length) {
    return html;
  }

  const remotePatterns = [
    /(?:https?:)?\/\/printinghub\.pk\/cdn\/shop\/(?:files|collections)\/([^"'\s?&]+)(?:\?[^"'\s]*)?/gi,
    /\/cdn\/shop\/(?:files|collections)\/([^"'\s?&]+)(?:\?[^"'\s]*)?/gi,
    /https:\/\/cdn\.shopify\.com\/s\/files\/[^/]+\/files\/([^"'\s?&]+)(?:\?[^"'\s]*)?/gi,
  ];

  const replaceRemoteFilename = (filename: string) => {
    const local = lookupLocalAsset(filename, map);
    if (local && localCatalogAssetExists(local)) {
      return local;
    }
    return "";
  };

  let out = html;
  for (const pattern of remotePatterns) {
    out = out.replace(pattern, (_match, filename: string) =>
      replaceRemoteFilename(filename),
    );
  }

  // Strip orphaned Shopify query-only URLs left when a CDN path was removed above.
  out = out.replace(/\ssrcset="\?[^"]*"/gi, "");
  out = out.replace(/\ssrc="\?[^"]*"/gi, "");

  // JSON-LD escapes slashes; query may contain \u0026 before the closing quote.
  out = out.replace(
    /https:\\\/\\\/printinghub\.pk\\\/cdn\\\/shop\\\/(?:files|collections)\\\/([^\\/?"]+)(?:\\\?[^"]*)?/gi,
    (_match, filename: string) => replaceRemoteFilename(filename),
  );

  // Static files in /public/catalog do not use Shopify ?v= / &width= params.
  out = out.replace(
    /(\/catalog\/[a-z0-9./_-]+\.(?:jpe?g|png|gif|webp|svg))(\?[^"'\s,]*)?/gi,
    "$1",
  );

  // Theme lazy-loader expects Shopify CDN URLs; use native loading for local assets.
  out = out.replace(/<img\b[^>]*\bsrc="\/catalog\/[^"]+"[^>]*>/gi, (tag) =>
    tag
      .replace(/\s+is="image-lazy"/gi, "")
      .replace(/\s+srcset="[^"]*"/gi, "")
      .replace(/\s+sizes="[^"]*"/gi, ""),
  );

  return repairCatalogImageLoadingState(out);
}