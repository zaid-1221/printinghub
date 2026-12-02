import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Shopping Bags",
  description:
    "Custom-printed shopping bags — eco-friendly sizes, handles, and high-quality branding for retail and gifts. Printing Hub Pakistan.",
};

export default function ShoppingBagsCollectionPage() {
  return <StorefrontCollectionPage slug="shopping-bags" />;
}