import { StorefrontProductExtras } from "@/components/StorefrontProductExtras";
import { StitchHtml } from "@/components/StitchHtml";
import { SiteLayout } from "@/components/layout/SiteLayout";
import {
  readStitchPageContent,
  type StitchPageSlug,
} from "@/lib/content";

type StitchPageProps = {
  slug: StitchPageSlug;
  mainClassName?: string;
  whatsappProductName?: string;
  productMoqSlug?: string;
};

export function StitchPage({
  slug,
  mainClassName = "",
  whatsappProductName,
  productMoqSlug,
}: StitchPageProps) {
  const html = readStitchPageContent(slug);

  return (
    <SiteLayout whatsappProductName={whatsappProductName}>
      <StitchHtml html={html} className={mainClassName} />
      {whatsappProductName && productMoqSlug ? (
        <StorefrontProductExtras
          productName={whatsappProductName}
          slug={productMoqSlug}
        />
      ) : null}
    </SiteLayout>
  );
}