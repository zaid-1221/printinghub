import Link from "next/link";
import { SeoLandingJsonLd } from "@/components/SeoLandingJsonLd";
import { StorefrontShell } from "@/components/StorefrontShell";
import { WhatsAppQuoteButton } from "@/components/WhatsAppQuoteButton";
import type { SeoLandingConfig } from "@/lib/site-content";
import {
  DELIVERY_CITIES,
  LAHORE_ADDRESS,
  LAHORE_AREAS,
  WORKING_HOURS,
} from "@/lib/site-content";

type ContentMarketingPageProps = {
  config: SeoLandingConfig;
};

export function ContentMarketingPage({ config }: ContentMarketingPageProps) {
  return (
    <StorefrontShell
      bodyClass="page-template blocks-corner--slightly"
      liveClassName="storefront page-template blocks-corner--slightly"
      foxThemeTemplate="page"
    >
      <SeoLandingJsonLd config={config} />
      <article className="ip-content-page page-width page-width--fixed section--padding">
        <nav aria-label="Breadcrumb" className="ip-content-page__breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true"> / </span>
          <span>{config.h1}</span>
        </nav>
        <h1 className="ip-content-page__title">{config.h1}</h1>
        <p className="ip-content-page__lead">{config.intro}</p>
        {config.paragraphs.map((p) => (
          <p className="ip-content-page__text" key={p.slice(0, 40)}>
            {p}
          </p>
        ))}
        {config.highlights && config.highlights.length > 0 ? (
          <section aria-labelledby="highlights-heading" className="ip-content-page__highlights">
            <h2 className="ip-content-page__heading" id="highlights-heading">
              Why choose Printing Hub
            </h2>
            <ul className="ip-content-page__link-list">
              {config.highlights.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ) : null}
        <section aria-labelledby="products-heading" className="ip-content-page__products">
          <h2 className="ip-content-page__heading" id="products-heading">
            Popular products
          </h2>
          <ul className="ip-content-page__link-list">
            {config.productLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="areas-heading" className="ip-content-page__areas">
          <h2 className="ip-content-page__heading" id="areas-heading">
            Areas we serve
          </h2>
          <p className="ip-content-page__text">
            <strong>Lahore:</strong> {LAHORE_AREAS.join(", ")}.{" "}
            <strong>Nationwide:</strong> {DELIVERY_CITIES.join(", ")}, and more
            via courier.
          </p>
          <p className="ip-content-page__text">
            <strong>Studio:</strong> {LAHORE_ADDRESS} · {WORKING_HOURS}
          </p>
        </section>
        <div className="ip-content-page__cta">
          <WhatsAppQuoteButton productName={config.h1} />
          <Link className="ip-content-page__contact-link" href="/contact-us">
            Contact us
          </Link>
        </div>
      </article>
    </StorefrontShell>
  );
}