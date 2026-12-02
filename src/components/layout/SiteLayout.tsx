import { StorefrontShell } from "@/components/StorefrontShell";

type SiteLayoutProps = {
  children: React.ReactNode;
  whatsappProductName?: string;
};

/** Same theme mirror header/footer as the home dashboard on every inner page. */
export function SiteLayout({
  children,
  whatsappProductName,
}: SiteLayoutProps) {
  return (
    <StorefrontShell whatsappProductName={whatsappProductName}>
      {children}
    </StorefrontShell>
  );
}