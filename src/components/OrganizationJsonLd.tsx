import Script from "next/script";
import {
  CONTACT_EMAIL,
  LAHORE_ADDRESS,
  SOCIAL_FACEBOOK_URL,
  SOCIAL_INSTAGRAM_URL,
  SOCIAL_TIKTOK_URL,
  WHATSAPP_PHONE_E164,
  WORKING_HOURS,
} from "@/lib/site-content";
import { SITE_NAME, SITE_NAME_LONG, SITE_URL } from "@/lib/seo";

export function OrganizationJsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        inLanguage: "en",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME_LONG,
        alternateName: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/printing-hub-logo.png`,
        email: CONTACT_EMAIL,
        sameAs: [
          SOCIAL_FACEBOOK_URL,
          SOCIAL_INSTAGRAM_URL,
          SOCIAL_TIKTOK_URL,
        ],
      },
      {
        "@type": "LocalBusiness",
        "@id": `${SITE_URL}/#localbusiness`,
        name: SITE_NAME_LONG,
        image: `${SITE_URL}/printing-hub-logo.png`,
        url: SITE_URL,
        telephone: `+${WHATSAPP_PHONE_E164}`,
        address: {
          "@type": "PostalAddress",
          streetAddress: LAHORE_ADDRESS,
          addressLocality: "Lahore",
          addressCountry: "PK",
        },
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
          opens: "00:00",
          closes: "23:59",
        },
        description: WORKING_HOURS,
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };

  return (
    <Script id="organization-jsonld" strategy="beforeInteractive" type="application/ld+json">
      {JSON.stringify(schema)}
    </Script>
  );
}