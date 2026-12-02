import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Pen",
  description:
    "Custom pens with logo and name — pad, screen, and digital printing. Printing Hub Pakistan.",
};

export default function PenCollectionPage() {
  return <StorefrontCollectionPage slug="pen" />;
}