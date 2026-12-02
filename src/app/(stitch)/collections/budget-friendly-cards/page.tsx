import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Budget Friendly Cards",
  description:
    "Budget-friendly cards — stylish designs for every celebration without exceeding your budget. Printing Hub Pakistan.",
};

export default function BudgetFriendlyCardsCollectionPage() {
  return <StorefrontCollectionPage slug="budget-friendly-cards" />;
}