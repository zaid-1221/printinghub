import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Menu Cards",
  description:
    "Event menu cards — elegant designs that showcase your offerings with style and clarity. Printing Hub Pakistan.",
};

export default function MenuCardsCollectionPage() {
  return <StorefrontCollectionPage slug="menu-cards" />;
}