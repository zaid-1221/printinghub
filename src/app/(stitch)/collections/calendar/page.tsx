import type { Metadata } from "next";
import { StorefrontCollectionPage } from "@/components/StorefrontCollectionPage";

export const metadata: Metadata = {
  title: "Calendar",
  description:
    "Table, wall, and poster calendars with offset and digital printing. Customize designs, sizes, and finishes. Printing Hub Pakistan.",
};

export default function CalendarCollectionPage() {
  return <StorefrontCollectionPage slug="calendar" />;
}