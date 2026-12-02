import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Wallet",
  description:
    "Premium custom wallets with durable stitching — suede, signature styles, and corporate branding. Printing Hub Pakistan.",
};

export default function WalletCollectionPage() {
  return <StorefrontCollectionPage slug="wallet" />;
}