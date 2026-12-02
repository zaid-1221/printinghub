import type { Metadata } from "next";
import { StitchPage } from "@/components/StitchPage";

export const metadata: Metadata = {
  title: "Book an Appointment",
};

export default function QuotePage() {
  return <StitchPage slug="quote" />;
}