import Script from "next/script";
import { FAQ_ITEMS } from "@/lib/site-content";

export function FaqJsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <Script id="faq-jsonld" strategy="beforeInteractive" type="application/ld+json">
      {JSON.stringify(schema)}
    </Script>
  );
}