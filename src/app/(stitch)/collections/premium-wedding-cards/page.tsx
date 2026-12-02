import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Premium Wedding Cards",
  description:
    "Premium wedding cards — luxurious designs for elegance, sophistication, and timeless love. Printing Hub Pakistan.",
};

export default function PremiumWeddingCardsCollectionPage() {
  return <StorefrontCollectionPage slug="premium-wedding-cards" />;
}