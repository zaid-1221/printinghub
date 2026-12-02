import type { Metadata } from "next";
import { StorefrontPage } from "@/components/StorefrontPage";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Printing Hub Pakistan — Urdu Bazar, Lahore production studio. Open 24 hours, seven days a week. WhatsApp quotes & nationwide delivery.",
};

export default function ContactUsPage() {
  return <StorefrontPage slug="contact-us" />;
}