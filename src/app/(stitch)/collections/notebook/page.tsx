import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Notebook",
  description:
    "Premium custom notebooks with logo and branding — corporate journals, spiral notebooks, and eco-friendly options. Printing Hub Pakistan.",
};

export default function NotebookCollectionPage() {
  return <StorefrontCollectionPage slug="notebook" />;
}