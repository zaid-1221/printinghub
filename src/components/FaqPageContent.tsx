import Link from "next/link";
import { FaqJsonLd } from "@/components/FaqJsonLd";
import { StorefrontShell } from "@/components/StorefrontShell";
import { WhatsAppQuoteButton } from "@/components/WhatsAppQuoteButton";
import { FAQ_ITEMS } from "@/lib/site-content";

export function FaqPageContent() {
  return (
    <StorefrontShell
      bodyClass="page-template faq blocks-corner--slightly"
      liveClassName="storefront page-template faq blocks-corner--slightly"
      foxThemeTemplate="page"
    >
      <FaqJsonLd />
      <div className="ip-content-page ip-faq-page page-width page-width--fixed section--padding">
        <h1 className="ip-content-page__title">Frequently asked questions</h1>
        <p className="ip-content-page__lead">
          Answers about delivery, paper, files, payments, and printing in Lahore
          and across Pakistan. Need more help?{" "}
          <Link href="/contact-us">Contact us</Link> or use WhatsApp.
        </p>
        <dl className="ip-faq-list">
          {FAQ_ITEMS.map((item) => (
            <div className="ip-faq-list__item" key={item.question}>
              <dt className="ip-faq-list__q">{item.question}</dt>
              <dd className="ip-faq-list__a">{item.answer}</dd>
            </div>
          ))}
        </dl>
        <p className="ip-content-page__text ip-faq-moq">
          <strong>MOQ &amp; COD:</strong> Minimum quantities depend on the
          product (often 25–100 pcs for cards and stickers; higher for custom
          boxes). Cash on Delivery is available on eligible Lahore orders —
          confirm when you place your order. Online prices are unchanged; message
          us for exact MOQ on your item.
        </p>
        <div className="ip-content-page__cta">
          <WhatsAppQuoteButton productName="printing" />
          <Link className="ip-content-page__contact-link" href="/contact-us">
            Contact us
          </Link>
        </div>
      </div>
    </StorefrontShell>
  );
}