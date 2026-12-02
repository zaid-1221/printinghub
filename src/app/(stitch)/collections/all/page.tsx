import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "All Collections",
  description:
    "Browse all Printing Hub Pakistan product collections — printing, packaging, wedding stationery, and promotional items.",
};

export default function AllCollectionsPage() {
  return <StorefrontCollectionPage slug="all" />;
}