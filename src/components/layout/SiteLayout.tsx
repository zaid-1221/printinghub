import { StitchHtml } from "@/components/StitchHtml";
import { readStitchPartial } from "@/lib/content";

type SiteLayoutProps = {
  children: React.ReactNode;
};

export function SiteLayout({ children }: SiteLayoutProps) {
  const headerHtml = readStitchPartial("header");
  const footerHtml = readStitchPartial("footer");

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <StitchHtml html={headerHtml} />
      <div className="pt-[9.5rem]">{children}</div>
      <StitchHtml html={footerHtml} />
    </div>
  );
}