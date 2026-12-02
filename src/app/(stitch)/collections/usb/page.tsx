import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "USB",
  description:
    "Custom USB flash drives with logo and branding — ideal corporate gifts and promotional products. Printing Hub Pakistan.",
};

export default function UsbCollectionPage() {
  return <StorefrontCollectionPage slug="usb" />;
}