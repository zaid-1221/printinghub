import Script from "next/script";
import type { SeoLandingConfig } from "@/lib/site-content";
import { SITE_NAME_LONG, SITE_URL } from "@/lib/seo";

type SeoLandingJsonLdProps = {
  config: SeoLandingConfig;
};

export function SeoLandingJsonLd({ config }: SeoLandingJsonLdProps) {
  const pageUrl = `${SITE_URL}/${config.slug}`;
  const body = [config.intro, ...config.paragraphs].join(" ");

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: config.title,
    description: config.metaDescription,
    inLanguage: "en",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: {
      "@type": "Service",
      name: config.h1,
      description: body.slice(0, 500),
      provider: {
        "@type": "Organization",
        name: SITE_NAME_LONG,
        url: SITE_URL,
      },
      areaServed: {
        "@type": "Country",
        name: "Pakistan",
      },
    },
  };

  return (
    <Script
      id={`seo-landing-jsonld-${config.slug}`}
      strategy="beforeInteractive"
      type="application/ld+json"
    >
      {JSON.stringify(schema)}
    </Script>
  );
}