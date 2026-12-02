import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Paper Bag",
  description:
    "Eco-friendly custom paper bags in various sizes — digital and offset printing with logos and branding. Printing Hub Pakistan.",
};

export default function PaperBagCollectionPage() {
  return <StorefrontCollectionPage slug="paper-bag" />;
}