"use client";

import { useEffect } from "react";
import { buildWhatsAppQuoteUrl } from "@/lib/whatsapp";

const CORPORATE_CATALOG_SECTION =
  'section.section-collection-list-slider[id*="28733762044103__collection_list_slider"]';

const CTA_ARROW =
  '<svg aria-hidden="true" class="ip-corporate-catalog-link__icon" fill="none" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 10H15.5M15.5 10L10.5 5M15.5 10L10.5 15" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg>';

function enhanceCorporateCategoryCards(root: ParentNode) {
  root.querySelectorAll("a.collection-card__wrapper").forEach((anchor) => {
    anchor.classList.add("ip-corporate-category-card");
  });
}

export function StorefrontCorporateCatalogEnhance() {
  useEffect(() => {
    const root = document.querySelector(CORPORATE_CATALOG_SECTION);
    if (!root) return;

    root.classList.add("ip-corporate-catalog-section");
    enhanceCorporateCategoryCards(root);

    const container = root.querySelector(".section__container");
    if (container && !root.querySelector(".ip-corporate-catalog-header")) {
      const header = document.createElement("header");
      header.className =
        "ip-corporate-catalog-header section__header s__header rich-text rich-text--tight";
      header.innerHTML = `
        <div class="section__header--text s__header--text">
          <h2 class="section__heading rich-text__heading h2">Branded merchandise</h2>
          <p class="ip-corporate-catalog-lead">Pens, stationery, drinkware, and tech — produced with your logo and delivered nationwide.</p>
        </div>
        <a class="ph-packaging__catalog ip-corporate-catalog-link" href="/collections/business-corporate">
          <span>View full catalogue</span>
          ${CTA_ARROW}
        </a>
      `;
      container.insertBefore(header, container.firstChild);
    }

    const content = root.querySelector(".section__content");
    if (content && !content.querySelector(".ip-corporate-catalog-ribbon")) {
      const ribbon = document.createElement("aside");
      ribbon.className = "ip-corporate-catalog-ribbon";
      ribbon.innerHTML = `
        <p class="ip-corporate-catalog-ribbon__text">
          <strong>Volume &amp; corporate pricing</strong>
          <span>Send quantity and artwork on WhatsApp — we confirm MOQ, proof, and dispatch timeline.</span>
        </p>
        <a class="btn btn--secondary ip-corporate-catalog-ribbon__btn" href="${buildWhatsAppQuoteUrl("corporate merchandise")}" target="_blank" rel="noopener noreferrer">
          <span class="btn__text">Request quote</span>
        </a>
      `;
      content.appendChild(ribbon);
    }
  }, []);

  return null;
}