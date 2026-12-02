import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Magnet Box",
  description:
    "Premium magnet closure boxes for packaging and retail — custom sizes, finishes, and printing. Printing Hub Pakistan.",
};

export default function MagnetBoxCollectionPage() {
  return <StorefrontCollectionPage slug="magnet-box" />;
}