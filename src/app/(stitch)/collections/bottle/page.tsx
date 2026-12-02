import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Bottle",
  description:
    "Custom printed water bottles — stainless steel and promotional styles for gifts and branding. Printing Hub Pakistan.",
};

export default function BottleCollectionPage() {
  return <StorefrontCollectionPage slug="bottle" />;
}