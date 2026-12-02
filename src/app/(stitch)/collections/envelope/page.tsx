import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Envelope",
  description:
    "Custom printed envelopes for corporate mail, invitations, and packaging — logo, colors, and premium materials. Printing Hub Pakistan.",
};

export default function EnvelopeCollectionPage() {
  return <StorefrontCollectionPage slug="envelope" />;
}