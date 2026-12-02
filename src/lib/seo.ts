import type { Metadata } from "next";
import type { SeoLandingConfig } from "@/lib/site-content";

/** Canonical site origin for metadata, sitemap, and JSON-LD. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://printinghub.pk";

export const SITE_NAME = "Printing Hub";

export const SITE_NAME_LONG = "Printing Hub Pakistan";

export const DEFAULT_DESCRIPTION =
  "Custom printing and packaging in Pakistan — business cards, wedding invitations, labels, stickers, and corporate boxes. Lahore studio, nationwide delivery, WhatsApp quotes.";

export const TITLE_TEMPLATE = `%s | ${SITE_NAME}`;

export function metaWithBrand(description: string): string {
  const trimmed = description.trim();
  if (trimmed.toLowerCase().includes("printing hub")) {
    return trimmed;
  }
  return `${trimmed} ${SITE_NAME_LONG}.`;
}

export function seoLandingMetadata(config: SeoLandingConfig): Metadata {
  return {
    title: config.title,
    description: config.metaDescription,
    alternates: {
      canonical: `/${config.slug}`,
    },
    openGraph: {
      title: config.title,
      description: config.metaDescription,
      url: `/${config.slug}`,
    },
  };
}

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Custom Printing & Packaging Pakistan`,
    template: TITLE_TEMPLATE,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "printing Lahore",
    "business cards Pakistan",
    "wedding cards Lahore",
    "custom boxes Pakistan",
    "sticker printing",
    "corporate packaging",
    "Printing Hub",
  ],
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Custom Printing & Packaging`,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
};