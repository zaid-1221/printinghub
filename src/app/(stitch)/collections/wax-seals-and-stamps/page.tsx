import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Wax Seals & Stamps",
  description:
    "Wax seals and stamps — timeless details to seal your moments with elegance and lasting impressions. Printing Hub Pakistan.",
};

export default function WaxSealsAndStampsCollectionPage() {
  return <StorefrontCollectionPage slug="wax-seals-and-stamps" />;
}