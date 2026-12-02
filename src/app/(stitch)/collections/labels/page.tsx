import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Labels",
  description:
    "Custom labels for packaging and branding — sizes, shapes, designs, and finishes. Printing Hub Pakistan.",
};

export default function LabelsCollectionPage() {
  return <StorefrontCollectionPage slug="labels" />;
}