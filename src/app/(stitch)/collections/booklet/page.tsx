import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Booklet",
  description:
    "Professional booklet printing for marketing, education, and events — glossy or matte finishes, custom fonts and colors. Printing Hub Pakistan.",
};

export default function BookletCollectionPage() {
  return <StorefrontCollectionPage slug="booklet" />;
}