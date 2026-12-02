import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "E-Cards",
  description:
    "E-Cards — modern, eco-friendly designs to share love and celebrations instantly. Printing Hub Pakistan.",
};

export default function ECardsCollectionPage() {
  return <StorefrontCollectionPage slug="e-cards" />;
}