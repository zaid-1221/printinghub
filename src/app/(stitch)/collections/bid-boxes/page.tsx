import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Bid Boxes",
  description:
    "Bid boxes — beautifully crafted to hold gifts and blessings with elegance, meaning, and grace. Printing Hub Pakistan.",
};

export default function BidBoxesCollectionPage() {
  return <StorefrontCollectionPage slug="bid-boxes" />;
}