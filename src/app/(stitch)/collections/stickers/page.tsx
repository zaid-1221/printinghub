import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Stickers",
  description:
    "Custom stickers and labels for branding and packaging. Printing Hub Pakistan.",
};

export default function StickersCollectionPage() {
  return <StorefrontCollectionPage slug="stickers" />;
}