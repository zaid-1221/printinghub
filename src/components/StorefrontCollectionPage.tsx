import { StorefrontBusinessCorporateGridFix } from "@/components/StorefrontBusinessCorporateGridFix";
import { StorefrontCollectionPaginationFix } from "@/components/StorefrontCollectionPaginationFix";
import { StorefrontProductCategoryCarouselEnhance } from "@/components/StorefrontProductCategoryCarouselEnhance";
import { StorefrontShell } from "@/components/StorefrontShell";
import { StitchHtml } from "@/components/StitchHtml";
import {
  readThemeCollectionMain,
  rewriteThemeLinks,
  type ThemeCollectionSlug,
} from "@/lib/theme-mirror";

const COLLECTION_BODY_CLASS =
  "collection-template business-corporate blocks-corner--slightly";

type StorefrontCollectionPageProps = {
  slug: ThemeCollectionSlug;
};

export function StorefrontCollectionPage({ slug }: StorefrontCollectionPageProps) {
  const main = rewriteThemeLinks(readThemeCollectionMain(slug));

  return (
    <StorefrontShell
      bodyClass={COLLECTION_BODY_CLASS}
      liveClassName={`storefront ${COLLECTION_BODY_CLASS}`}
      foxThemeTemplate="collection"
    >
      <StitchHtml html={main} />
      <StorefrontProductCategoryCarouselEnhance />
      {slug === "business-corporate" ? (
        <StorefrontBusinessCorporateGridFix />
      ) : slug === "all" ? (
        <StorefrontCollectionPaginationFix />
      ) : null}
    </StorefrontShell>
  );
}