import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Keychain",
  description:
    "Custom keychains and keyrings — leather, wood, metal, engraved, acrylic, and personalized printing. Printing Hub Pakistan.",
};

export default function KeychainCollectionPage() {
  return <StorefrontCollectionPage slug="keychain" />;
}