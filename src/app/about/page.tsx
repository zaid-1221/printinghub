import type { Metadata } from "next";
import { StitchPage } from "@/components/StitchPage";

export const metadata: Metadata = {
  title: "About Us",
};

export default function AboutPage() {
  return <StitchPage slug="about" />;
}