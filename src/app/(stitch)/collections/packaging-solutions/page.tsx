import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Packaging Solutions",
  description:
    "Custom packaging in Pakistan — corrugated mailers, magnet boxes, shopping bags, labels, and product packaging with logo print and nationwide delivery. Printing Hub.",
};

export default function PackagingSolutionsCollectionPage() {
  return <StorefrontCollectionPage slug="packaging-solutions" />;
}