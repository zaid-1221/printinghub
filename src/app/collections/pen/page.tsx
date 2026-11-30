import type { Metadata } from "next";
import { StitchPage } from "@/components/StitchPage";

export const metadata: Metadata = {
  title: "Pen Collection",
};

export default function PenCollectionPage() {
  return <StitchPage slug="pen" />;
}