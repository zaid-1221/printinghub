import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Acrylic Wedding Cards",
  description:
    "Sleek acrylic wedding cards — modern designs for elegance, uniqueness, and lasting impressions. Printing Hub Pakistan.",
};

export default function AcrylicWeddingCardsCollectionPage() {
  return <StorefrontCollectionPage slug="acrylic-wedding-cards" />;
}