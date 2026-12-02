import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Nikahnama",
  description:
    "Elegant Nikahnama designs that symbolize love, commitment, and the beauty of your special union. Printing Hub Pakistan.",
};

export default function NikahnamaCollectionPage() {
  return <StorefrontCollectionPage slug="nikahnama" />;
}