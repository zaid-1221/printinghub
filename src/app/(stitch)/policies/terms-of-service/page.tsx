import type { Metadata } from "next";
import { PolicyPageContent } from "@/components/PolicyPageContent";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms and conditions for using Printing Hub — orders, billing, shipping, and your rights when buying print services online.",
};

export default function TermsOfServicePage() {
  return <PolicyPageContent slug="terms-of-service" />;
}