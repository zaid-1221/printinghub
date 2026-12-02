import type { Metadata } from "next";
import { OrganizationJsonLd } from "@/components/OrganizationJsonLd";
import { rootMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...rootMetadata,
  icons: {
    icon: "/printing-hub-logo.png",
    shortcut: "/printing-hub-logo.png",
    apple: "/printing-hub-logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <OrganizationJsonLd />
        {children}
      </body>
    </html>
  );
}