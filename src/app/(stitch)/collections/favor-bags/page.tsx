import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Favor Bags",
  description:
    "Stylish wedding favor bags — keepsakes crafted for love, gratitude, and memories for your guests. Printing Hub Pakistan.",
};

export default function FavorBagsCollectionPage() {
  return <StorefrontCollectionPage slug="favor-bags" />;
}