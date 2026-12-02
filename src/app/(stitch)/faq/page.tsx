import type { Metadata } from "next";
import { FaqPageContent } from "@/components/FaqPageContent";

export const metadata: Metadata = {
  title: "FAQ — Printing, Delivery & File Setup",
  description:
    "English FAQ for Printing Hub customers — delivery times, GSM paper, CMYK files, bleed, proofs, payments, MOQ, and COD in Lahore and across Pakistan.",
  alternates: { canonical: "/faq" },
  openGraph: {
    title: "Printing FAQ | Printing Hub Pakistan",
    description:
      "Answers about delivery, paper, files, payments, and printing in Lahore and nationwide.",
    url: "/faq",
  },
};

export default function FaqPage() {
  return <FaqPageContent />;
}