import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Business Cards",
  description:
    "Premium custom business cards — foil-stamped, acrylic, triple-layered, and high-quality finishes. Printing Hub Pakistan.",
};

export default function BusinessCardsCollectionPage() {
  return <StorefrontCollectionPage slug="business-cards" />;
}