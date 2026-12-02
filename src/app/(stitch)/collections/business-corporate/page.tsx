import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";
import { DEFAULT_DESCRIPTION } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Business Corporate",
  description: DEFAULT_DESCRIPTION,
};

export default function BusinessCorporatePage() {
  return <StorefrontCollectionPage slug="business-corporate" />;
}