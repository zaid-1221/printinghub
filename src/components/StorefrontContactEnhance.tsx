"use client";

import { useEffect } from "react";
import {
  CONTACT_EMAIL,
  DELIVERY_CITIES,
  GOOGLE_MAPS_STUDIO_EMBED_URL,
  GOOGLE_MAPS_STUDIO_URL,
  LAHORE_ADDRESS,
  LAHORE_AREAS,
  WHATSAPP_PHONE_DISPLAY,
  WHATSAPP_PHONE_E164,
  WORKING_HOURS,
} from "@/lib/site-content";
import { buildWhatsAppQuoteUrl } from "@/lib/whatsapp";
import { WHATSAPP_ICON_SVG } from "@/lib/whatsapp-icon";

const PHONE_TEL = `+${WHATSAPP_PHONE_E164}`;

function buildContactHubHtml(): string {
  const waUrl = buildWhatsAppQuoteUrl("printing");
  return `
    <section class="ip-contact-hub" aria-labelledby="ip-contact-page-title">
      <h1 id="ip-contact-page-title" class="ip-contact-hub__page-title">Contact Us</h1>
      <div class="ip-contact-hub__intro">
        <p class="ip-contact-hub__lead">
          Need a quote or artwork help? Message us on WhatsApp with your product, quantity, and timeline—we usually reply within minutes.
        </p>
        <a
          class="ip-wa-quote ip-wa-quote--primary ip-wa-quote--large ip-contact-hub__wa"
          href="${waUrl}"
          target="_blank"
          rel="noopener noreferrer"
        >
          ${WHATSAPP_ICON_SVG}
          <span>Chat on WhatsApp</span>
        </a>
      </div>
      <ul class="ip-contact-hub__grid">
        <li class="ip-contact-hub__card">
          <span class="ip-contact-hub__card-label">Phone &amp; WhatsApp</span>
          <a class="ip-contact-hub__card-value" href="tel:${PHONE_TEL}">${WHATSAPP_PHONE_DISPLAY}</a>
        </li>
        <li class="ip-contact-hub__card">
          <span class="ip-contact-hub__card-label">Email</span>
          <a class="ip-contact-hub__card-value" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>
        </li>
        <li class="ip-contact-hub__card">
          <span class="ip-contact-hub__card-label">Studio hours</span>
          <span class="ip-contact-hub__card-value ip-contact-hub__card-value--plain">${WORKING_HOURS}</span>
        </li>
        <li class="ip-contact-hub__card ip-contact-hub__card--wide">
          <span class="ip-contact-hub__card-label">Lahore studio</span>
          <a
            class="ip-contact-hub__card-value"
            href="${GOOGLE_MAPS_STUDIO_URL}"
            target="_blank"
            rel="noopener noreferrer"
          >${LAHORE_ADDRESS}</a>
          <div class="ip-contact-hub__map" aria-hidden="true">
            <iframe
              title="Printing Hub studio location on Google Maps"
              src="${GOOGLE_MAPS_STUDIO_EMBED_URL}"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              allowfullscreen
            ></iframe>
          </div>
        </li>
      </ul>
      <div class="ip-contact-hub__areas" aria-labelledby="contact-areas-heading">
        <h3 id="contact-areas-heading" class="ip-contact-hub__areas-title">Areas we serve</h3>
        <p class="ip-contact-hub__areas-line"><strong>Lahore areas:</strong> ${LAHORE_AREAS.join(", ")}</p>
        <p class="ip-contact-hub__areas-line"><strong>Delivery cities:</strong> ${DELIVERY_CITIES.join(", ")}, and nationwide courier.</p>
      </div>
    </section>
  `;
}

export function StorefrontContactEnhance() {
  useEffect(() => {
    const main = document.getElementById("MainContent");
    if (!main) return;

    const contactSection = main.querySelector(".contact-form");
    const wrapper = main.querySelector(".contact-form__wrapper");
    const formCol = main.querySelector(".contact-form__form");

    if (wrapper && !wrapper.querySelector(".ip-contact-hub")) {
      if (formCol) {
        formCol.setAttribute("hidden", "");
        formCol.classList.add("ip-contact-form--hidden");
      }

      const hub = document.createElement("div");
      hub.className = "ip-contact-hub-wrap";
      hub.innerHTML = buildContactHubHtml();
      wrapper.replaceChildren(hub);
    }

    const orphanAreas = main.querySelector(".ip-contact-areas");
    orphanAreas?.remove();

    main
      .querySelector(".section-breadcrumb")
      ?.closest(".shopify-section")
      ?.remove();
    main.querySelector(".page__title")?.closest(".shopify-section")?.remove();

    contactSection?.classList.add("ip-contact-section--enhanced");
  }, []);

  return null;
}