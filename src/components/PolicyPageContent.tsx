import Link from "next/link";
import { StitchHtml } from "@/components/StitchHtml";
import { StorefrontShell } from "@/components/StorefrontShell";
import {
  POLICY_TITLES,
  readPolicyBody,
  type PolicySlug,
} from "@/lib/policies";

type PolicyPageContentProps = {
  slug: PolicySlug;
};

export function PolicyPageContent({ slug }: PolicyPageContentProps) {
  const title = POLICY_TITLES[slug];
  const bodyHtml = readPolicyBody(slug);

  return (
    <StorefrontShell
      bodyClass="page-template blocks-corner--slightly"
      liveClassName="storefront page-template blocks-corner--slightly"
      foxThemeTemplate="page"
    >
      <article className="ip-content-page ip-policy-page page-width page-width--fixed section--padding">
        <nav aria-label="Breadcrumb" className="ip-content-page__breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true"> / </span>
          <span>{title}</span>
        </nav>
        <h1 className="ip-content-page__title">{title}</h1>
        <StitchHtml
          className="ip-policy-page__body rte"
          html={bodyHtml}
        />
        <p className="ip-content-page__text ip-policy-page__help">
          Questions about these policies?{" "}
          <Link href="/contact-us">Contact us</Link>.
        </p>
      </article>
    </StorefrontShell>
  );
}