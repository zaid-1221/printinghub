import type { Metadata } from "next";
import { StitchPage } from "@/components/StitchPage";

export const metadata: Metadata = {
  title: "Business Corporate",
};

export default function BusinessCorporatePage() {
  return <StitchPage slug="business-corporate" />;
}