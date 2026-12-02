import { StorefrontContactEnhance } from "@/components/StorefrontContactEnhance";
import { StorefrontShell } from "@/components/StorefrontShell";
import { StitchHtml } from "@/components/StitchHtml";
import {
  readStorefrontPageMain,
  rewriteThemeLinks,
  type StorefrontPageSlug,
} from "@/lib/theme-mirror";

const PAGE_BODY_CLASS = "page-template contact blocks-corner--slightly";

type StorefrontPageProps = {
  slug: StorefrontPageSlug;
};

export function StorefrontPage({ slug }: StorefrontPageProps) {
  const main = rewriteThemeLinks(readStorefrontPageMain(slug));

  return (
    <StorefrontShell
      bodyClass={PAGE_BODY_CLASS}
      liveClassName={`storefront ${PAGE_BODY_CLASS}`}
      foxThemeTemplate="page"
    >
      <StitchHtml html={main} />
      {slug === "contact-us" ? <StorefrontContactEnhance /> : null}
    </StorefrontShell>
  );
}