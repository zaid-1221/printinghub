import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Acrylic Boxes",
  description:
    "Acrylic boxes — modern, durable designs for gifts, keepsakes, and cherished memories. Printing Hub Pakistan.",
};

export default function AcrylicBoxesCollectionPage() {
  return <StorefrontCollectionPage slug="acrylic-boxes" />;
}