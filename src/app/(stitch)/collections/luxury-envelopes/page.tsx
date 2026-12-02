import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Luxury Envelopes",
  description:
    "Custom luxury envelopes for weddings and special moments — foil stamping, embossing, and premium 260gsm cardstock. Printing Hub Pakistan.",
};

export default function LuxuryEnvelopesCollectionPage() {
  return <StorefrontCollectionPage slug="luxury-envelopes" />;
}