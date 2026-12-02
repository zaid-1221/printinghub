import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Flyers",
  description:
    "Custom flyers for business and events — lightweight, cost-effective marketing with full-color printing. Printing Hub Pakistan.",
};

export default function FlyersCollectionPage() {
  return <StorefrontCollectionPage slug="flyers" />;
}