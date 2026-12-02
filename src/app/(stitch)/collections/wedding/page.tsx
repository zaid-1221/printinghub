import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Wedding Collections",
  description:
    "Wedding stationery in Pakistan — premium and budget invitation cards, acrylic sets, nikahnama, luxury envelopes, wax seals, and favor bags. Printing Hub Lahore.",
};

export default function WeddingCollectionPage() {
  return <StorefrontCollectionPage slug="wedding" />;
}