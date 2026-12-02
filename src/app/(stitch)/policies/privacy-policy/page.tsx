import type { Metadata } from "next";
import { PolicyPageContent } from "@/components/PolicyPageContent";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Printing Hub collects, uses, and protects your information when you order printing and packaging in Pakistan.",
};

export default function PrivacyPolicyPage() {
  return <PolicyPageContent slug="privacy-policy" />;
}