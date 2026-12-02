import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Corrugated Box",
  description:
    "Custom corrugated boxes for shipping, retail, and storage — mailer, banker’s, and heavy-duty options with digital and offset printing. Printing Hub Pakistan.",
};

export default function CorrugatedBoxCollectionPage() {
  return <StorefrontCollectionPage slug="corrugated-box" />;
}