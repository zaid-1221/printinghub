"use client";

import { useEffect } from "react";
import {
  createThemeFaqAccordionItem,
  faqItemsBeyondHomePreview,
  wireStorefrontFaqAccordions,
} from "@/lib/theme-faq-accordion";
import { buildWhatsAppQuoteUrl } from "@/lib/whatsapp";

const HERO_SECTION =
  "#shopify-section-template--28733761683655__banners_with_categories_CAYdNw";

const FEATURED_COLLECTION =
  "#shopify-section-template--28733761683655__featured_collection_bdaamt";

const COUNTDOWN_SECTION =
  "#shopify-section-template--28733761683655__featured_countdown_timer_3fGqxk";

const FAQ_SECTION =
  "#shopify-section-template--28733761683655__collapsible_tabs_wXmhDY";

const PACKAGING_SECTION =
  "#shopify-section-template--28733761683655__image_cards_rpLpCG";

const WEDDING_COLLECTION_SECTION =
  "#shopify-section-template--28733761683655__collection_list_qnLyzX";

const VALUE_PILLS_SECTION =
  "#shopify-section-template--28733761683655__buttons_with_icon_4aCc9C";

const SECTION_HEADER_CTA_ARROW =
  '<svg aria-hidden="true" class="ph-packaging__icon" fill="none" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 10H15.5M15.5 10L10.5 5M15.5 10L10.5 15" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg>';

/** Low-signal merch cards on the home grid — core story is print, wedding, packaging. */
const HIDDEN_HOME_PRODUCT_HANDLES = ["shirt-1", "cap"] as const;

export function StorefrontHomeMarketingEnhance() {
  useEffect(() => {
    enhanceHero();
    insertHomeWhatsAppCta();
    enhanceFeaturedCollection();
    enhancePackagingSection();
    enhanceCorporateGridSection();
    enhancePromoBannerCopy("#shopify-section-template--28733761683655__promotion_banner_VCkmzP");
    enhanceWeddingCollectionSection();
    enhanceHomeFaqHeader();
    linkHomeFaqSection();
    return enhanceValuePillsMobileScroll();
  }, []);

  return null;
}

function enhanceValuePillsMobileScroll(): () => void {
  const mql = window.matchMedia("(max-width: 767.98px)");
  let scroller: HTMLElement | null = null;
  let onScroll: (() => void) | null = null;

  const unbind = () => {
    if (scroller && onScroll) {
      scroller.removeEventListener("scroll", onScroll);
      scroller.classList.remove("swipe--begin", "swipe--end");
    }
    scroller = null;
    onScroll = null;
  };

  const bind = () => {
    unbind();
    if (!mql.matches) return;

    const root = document.querySelector(VALUE_PILLS_SECTION);
    scroller = root?.querySelector<HTMLElement>(".section__content.swipe-mobile") ?? null;
    if (!scroller) return;

    onScroll = () => {
      const { scrollLeft, clientWidth, scrollWidth } = scroller!;
      const atStart = scrollLeft <= 1;
      const atEnd = Math.ceil(scrollLeft + clientWidth) >= scrollWidth - 1;
      scroller!.classList.toggle("swipe--begin", atStart);
      scroller!.classList.toggle("swipe--end", atEnd);
    };

    onScroll();
    scroller.addEventListener("scroll", onScroll, { passive: true });
  };

  const onMqChange = () => bind();
  bind();
  mql.addEventListener("change", onMqChange);

  return () => {
    mql.removeEventListener("change", onMqChange);
    unbind();
  };
}

function enhanceHero() {
  const root = document.querySelector(HERO_SECTION);
  if (!root) return;

  root.querySelectorAll("a.card-media--link").forEach((link) => {
    const nested = link.querySelector("button");
    if (!nested) return;

    const span = document.createElement("span");
    span.className = `${nested.className} ip-card-cta`;
    span.setAttribute("role", "presentation");
    span.innerHTML = nested.innerHTML;
    nested.replaceWith(span);
  });
}

function enhanceFeaturedCollection() {
  const root = document.querySelector(FEATURED_COLLECTION);
  if (!root) return;

  root.querySelectorAll("a[href*='/products/']").forEach((anchor) => {
    const href = anchor.getAttribute("href") ?? "";
    const match = href.match(/\/products\/([^/?#]+)/);
    const handle = match?.[1];
    if (handle && (HIDDEN_HOME_PRODUCT_HANDLES as readonly string[]).includes(handle)) {
      anchor.closest(".f-column")?.remove();
    }
  });

  insertSectionLead(
    root.querySelector(".section__header--text"),
    "Wedding stationery, packaging, and business print — priced on WhatsApp for your quantity.",
  );
}

function enhancePackagingSection() {
  const root = document.querySelector(PACKAGING_SECTION);
  if (!root) return;

  insertSectionLead(
    root.querySelector(".ph-packaging__intro"),
    "Corrugated boxes, rigid magnet packaging, shopping bags, and labels — MOQ and lead time on WhatsApp.",
  );
}

function enhanceCorporateGridSection() {
  const root = document.querySelector(COUNTDOWN_SECTION);
  if (!root || root.querySelector(".ip-corporate-grid-header")) return;

  const itemsCol = root.querySelector(".countdown-with-multi__items");
  if (!itemsCol) return;

  const header = document.createElement("header");
  header.className = "ip-corporate-grid-header section__header s__header rich-text rich-text--tight";
  header.innerHTML = `
    <div class="section__header--text s__header--text">
      <h2 class="section__heading rich-text__heading h2">Branded merchandise</h2>
      <p class="ip-corporate-grid-lead">Pens, stationery, drinkware, and tech — produced with your logo and shipped nationwide.</p>
    </div>
    <a class="ph-packaging__catalog ip-corporate-grid-link" href="/collections/business-corporate">
      <span>View full catalogue</span>
      ${SECTION_HEADER_CTA_ARROW}
    </a>
  `;

  root.classList.add("ip-corporate-grid-section");

  const sectionInner = root.querySelector(".section.section--padding");
  sectionInner?.insertBefore(header, sectionInner.firstChild);

  itemsCol.querySelectorAll("a.card-media--link").forEach((anchor) => {
    anchor.classList.add("ip-corporate-category-card");
  });
}

function enhancePromoBannerCopy(promoSectionSelector: string) {
  const root = document.querySelector(promoSectionSelector);
  if (!root) return;

  const sub = root.querySelector(".rich-text__subheading");
  if (sub) sub.textContent = "Bulk & corporate orders";

  const typewriter = root.querySelector<HTMLElement>("[data-promo-typewriter]");
  if (typewriter) {
    typewriter.setAttribute(
      "data-promo-typewriter",
      "10% off corporate print runs|Volume pricing on packaging|Lahore pickup · nationwide courier",
    );
  }
}

function enhanceHomeFaqHeader() {
  const root = document.querySelector(FAQ_SECTION);
  if (!root || root.classList.contains("ip-faq-header-enhanced")) return;

  const header = root.querySelector(".section__header");
  const headerText = root.querySelector(".section__header--text");
  if (!header || !headerText) return;

  const buttonsWrap = root.querySelector(".section__header--buttons");
  const contactLink = buttonsWrap?.querySelector<HTMLAnchorElement>("a[href]");
  if (!contactLink) return;

  root.classList.add("ip-faq-header-enhanced");
  header.classList.add("ip-faq-sidebar");

  if (!headerText.querySelector(".ip-faq-eyebrow")) {
    const eyebrow = document.createElement("p");
    eyebrow.className = "ip-faq-eyebrow";
    eyebrow.textContent = "Got Questions?";
    const heading = headerText.querySelector(".section__heading");
    if (heading) headerText.insertBefore(eyebrow, heading);
    else headerText.prepend(eyebrow);
  }

  const descEl = headerText.querySelector(".section__description");
  if (descEl) {
    const p = descEl.querySelector("p");
    if (p) {
      p.textContent =
        "Everything you need to know about order processing, nationwide turnaround times, and file requirements.";
      p.className = "ip-faq-intro";
    }
  }

  if (!headerText.querySelector(".ip-faq-contact-card")) {
    const href = contactLink.getAttribute("href") ?? "/pages/contact-us";
    const card = document.createElement("div");
    card.className = "ip-faq-contact-card";
    card.innerHTML = `
      <p class="ip-faq-contact-card__text">Shoot our team an email & we’ll get back to you ASAP with customized quotes or artwork help.</p>
      <a class="btn ip-faq-contact-card__btn" href="${href}">
        <svg aria-hidden="true" class="ip-faq-contact-card__icon" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M4 6h16v12H4V6zm0 0l8 7 8-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span class="btn__text">Contact Us</span>
      </a>
    `;
    headerText.appendChild(card);
  }

  buttonsWrap?.remove();
}

function linkHomeFaqSection() {
  const root = document.querySelector(FAQ_SECTION);
  if (!root || root.querySelector(".ip-faq-view-all")) return;
  const accordionCol = root.querySelector(".collapsible-tabs__content-col");
  const accordionParent = root.querySelector(".accordion-parent");
  if (!accordionCol || !accordionParent) return;

  const wrap = document.createElement("div");
  wrap.className = "ip-faq-view-all-wrap";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "ip-faq-view-all btn btn--secondary";
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = `<span class="btn__text">View all FAQs</span>`;
  wrap.appendChild(btn);
  accordionCol.appendChild(wrap);

  const label = () => btn.querySelector<HTMLElement>(".btn__text");

  const collapseExtraFaqs = (panel: HTMLElement) => {
    panel.classList.remove("ip-faq-extra-panel--open");
    const onEnd = (event: TransitionEvent) => {
      if (event.target !== panel || event.propertyName !== "grid-template-rows") {
        return;
      }
      panel.removeEventListener("transitionend", onEnd);
      panel.remove();
      btn.setAttribute("aria-expanded", "false");
      const text = label();
      if (text) text.textContent = "View all FAQs";
    };
    panel.addEventListener("transitionend", onEnd);
  };

  const expandExtraFaqs = () => {
    const template = accordionParent.querySelector(".accordion-item");
    if (!template) return;

    const panel = document.createElement("div");
    panel.className = "ip-faq-extra-panel";
    const inner = document.createElement("div");
    inner.className = "ip-faq-extra-panel__inner";

    const extra = faqItemsBeyondHomePreview();
    extra.forEach((item) => {
      const el = createThemeFaqAccordionItem(
        item.question,
        item.answer,
        template,
      );
      el.classList.add("ip-faq-item--extra");
      inner.appendChild(el);
    });

    panel.appendChild(inner);
    accordionParent.appendChild(panel);
    wireStorefrontFaqAccordions(accordionParent);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        panel.classList.add("ip-faq-extra-panel--open");
      });
    });

    btn.setAttribute("aria-expanded", "true");
    const text = label();
    if (text) text.textContent = "View less";
  };

  btn.addEventListener("click", () => {
    const panel = accordionParent.querySelector<HTMLElement>(".ip-faq-extra-panel");
    if (panel) {
      collapseExtraFaqs(panel);
      return;
    }
    expandExtraFaqs();
  });
}

function enhanceWeddingCollectionSection() {
  const root = document.querySelector(WEDDING_COLLECTION_SECTION);
  if (!root) return;

  insertSectionLead(
    root.querySelector(".section__header--text"),
    "Nikahnama, invitations, favor bags, and matching stationery — design proof before print.",
  );

  const header = root.querySelector(".section__header");
  if (!header || header.querySelector(".ph-packaging__catalog")) return;

  const link = document.createElement("a");
  link.className = "ph-packaging__catalog";
  link.href = "/collections/premium-wedding-cards";
  link.innerHTML = `<span>View wedding catalog</span>${SECTION_HEADER_CTA_ARROW}`;
  header.appendChild(link);
}

function insertSectionLead(container: Element | null, text: string) {
  if (!container || container.querySelector(".ip-featured-lead")) return;

  const lead = document.createElement("p");
  lead.className = "ip-featured-lead";
  lead.textContent = text;
  container.appendChild(lead);
}

function insertHomeWhatsAppCta() {
  const hero = document.querySelector(HERO_SECTION);
  if (!hero || document.querySelector(".ip-home-wa-cta")) return;

  const block = document.createElement("section");
  block.className = "ip-home-wa-cta page-width page-width--fixed";
  block.setAttribute("aria-label", "WhatsApp quote");
  block.innerHTML = `
    <div class="ip-home-wa-cta__inner">
      <div class="ip-home-wa-cta__copy">
        <h2 class="ip-home-wa-cta__title">Get a quick quote on WhatsApp</h2>
        <p class="ip-home-wa-cta__text">Share product, quantity, and deadline — we reply with price and lead time (usually same day).</p>
      </div>
      <a class="ip-wa-quote ip-wa-quote--primary ip-wa-quote--large" href="${buildWhatsAppQuoteUrl("printing")}" target="_blank" rel="noopener noreferrer">
        <span>Chat on WhatsApp</span>
      </a>
    </div>
  `;
  hero.insertAdjacentElement("afterend", block);
}