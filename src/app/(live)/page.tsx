import type { Metadata } from "next";
import { StorefrontLivePage } from "@/components/StorefrontLivePage";
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_NAME_LONG } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    absolute: `Custom Printing & Packaging in Pakistan | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "custom printing Pakistan",
    "printing company Lahore",
    "wedding invitation cards",
    "business card printing",
    "custom packaging",
    SITE_NAME_LONG,
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `Custom Printing & Packaging | ${SITE_NAME_LONG}`,
    description: DEFAULT_DESCRIPTION,
    url: "/",
  },
};

export default function HomePage() {
  return <StorefrontLivePage />;
}