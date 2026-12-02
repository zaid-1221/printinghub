import { StorefrontProductCategoryCarouselEnhance } from "@/components/StorefrontProductCategoryCarouselEnhance";
import { StorefrontProductEnhance } from "@/components/StorefrontProductEnhance";
import { StorefrontShell } from "@/components/StorefrontShell";
import { StitchHtml } from "@/components/StitchHtml";
import {
  readThemeProductMain,
  rewriteThemeLinks,
  type ThemeProductSlug,
} from "@/lib/theme-mirror";

function productDisplayName(slug: ThemeProductSlug, html: string): string {
  const match = html.match(
    /<h1[^>]*class="[^"]*product__title[^"]*"[^>]*>([^<]+)</,
  );
  if (match?.[1]) return match[1].trim();
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

const PRODUCT_BODY_CLASS = "product-template blocks-corner--slightly";

type StorefrontProductPageProps = {
  slug: ThemeProductSlug;
};

export function StorefrontProductPage({ slug }: StorefrontProductPageProps) {
  const raw = readThemeProductMain(slug);
  const main = rewriteThemeLinks(raw);
  const productName = productDisplayName(slug, raw);

  return (
    <StorefrontShell
      bodyClass={PRODUCT_BODY_CLASS}
      liveClassName={`storefront ${PRODUCT_BODY_CLASS}`}
      foxThemeTemplate="product"
      whatsappProductName={productName}
    >
      <StitchHtml html={main} />
      <StorefrontProductCategoryCarouselEnhance />
      <StorefrontProductEnhance productName={productName} slug={slug} />
    </StorefrontShell>
  );
}