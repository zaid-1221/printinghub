import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Cap",
  description:
    "Premium custom cap printing — baseball, trucker, and fitted styles with logos and embroidery. Printing Hub Pakistan.",
};

export default function CapCollectionPage() {
  return <StorefrontCollectionPage slug="cap" />;
}