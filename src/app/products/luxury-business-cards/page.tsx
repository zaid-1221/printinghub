import type { Metadata } from "next";
import { StitchPage } from "@/components/StitchPage";

export const metadata: Metadata = {
  title: "Luxury Business Cards",
};

export default function LuxuryBusinessCardsPage() {
  return <StitchPage slug="luxury-business-cards" />;
}