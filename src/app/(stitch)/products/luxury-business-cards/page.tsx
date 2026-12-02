import type { Metadata } from "next";
import { StitchPage } from "@/components/StitchPage";

const PRODUCT_NAME = "Luxury Business Cards";

export const metadata: Metadata = {
  title: "Luxury Business Cards",
};

export default function LuxuryBusinessCardsPage() {
  return (
    <StitchPage
      productMoqSlug="luxury-business-cards"
      slug="luxury-business-cards"
      whatsappProductName={PRODUCT_NAME}
    />
  );
}