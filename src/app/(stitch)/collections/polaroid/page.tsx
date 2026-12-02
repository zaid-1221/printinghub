import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Polaroid",
  description:
    "Custom polaroid prints and photo cards for events and gifts. Printing Hub Pakistan.",
};

export default function PolaroidCollectionPage() {
  return <StorefrontCollectionPage slug="polaroid" />;
}