import type { Metadata } from "next";
import { StitchPage } from "@/components/StitchPage";

export const metadata: Metadata = {
  title: "Notebook Collection",
};

export default function NotebookCollectionPage() {
  return <StitchPage slug="notebook" />;
}