import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Mugs",
  description:
    "Custom-printed ceramic mugs — logo, photos, and multi-color designs, dishwasher-safe. Printing Hub Pakistan.",
};

export default function MugsCollectionPage() {
  return <StorefrontCollectionPage slug="mugs" />;
}