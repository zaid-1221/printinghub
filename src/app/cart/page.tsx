import type { Metadata } from "next";
import { StitchPage } from "@/components/StitchPage";

export const metadata: Metadata = {
  title: "Shopping Cart",
};

export default function CartPage() {
  return <StitchPage slug="cart" />;
}