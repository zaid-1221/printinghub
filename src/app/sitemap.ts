import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { SEO_LANDING_PAGES } from "@/lib/site-content";
import {
  MIRROR_COLLECTION_SLUGS,
  listReferencedProductHandles,
  listThemeProductSlugs,
} from "@/lib/theme-mirror";

const STATIC_ROUTES = [
  "",
  "/about",
  "/contact-us",
  "/faq",
  "/quote",
  "/cart",
  "/policies/privacy-policy",
  "/policies/terms-of-service",
  "/products/luxury-business-cards",
] as const;

/** Stable literal — `new Date()` breaks Cache Components prerender. */
const SITEMAP_LAST_MODIFIED = new Date("2025-12-01T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const now = SITEMAP_LAST_MODIFIED;

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  const landingEntries: MetadataRoute.Sitemap = Object.keys(
    SEO_LANDING_PAGES,
  ).map((slug) => ({
    url: `${SITE_URL}/${slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const collectionEntries: MetadataRoute.Sitemap = MIRROR_COLLECTION_SLUGS.map(
    (slug) => ({
      url: `${SITE_URL}/collections/${slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: slug === "all" ? 0.8 : 0.75,
    }),
  );

  const productHandles = new Set([
    ...listThemeProductSlugs(),
    ...listReferencedProductHandles(),
  ]);
  const productEntries: MetadataRoute.Sitemap = [...productHandles].map(
    (handle) => ({
      url: `${SITE_URL}/products/${handle}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    }),
  );

  return [
    ...staticEntries,
    ...landingEntries,
    ...collectionEntries,
    ...productEntries,
  ];
}