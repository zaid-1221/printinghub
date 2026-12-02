import type { Metadata } from "next";
import { StitchPage } from "@/components/StitchPage";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "About Printing Hub — Lahore printing studio for weddings, corporate branding, and custom packaging. Urdu Bazar studio, nationwide delivery.",
};

export default function AboutPage() {
  return <StitchPage slug="about" />;
}