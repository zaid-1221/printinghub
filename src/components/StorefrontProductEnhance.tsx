"use client";

import { useEffect } from "react";
import { getProductMoqInfo } from "@/lib/site-content";
import { WHATSAPP_ICON_SVG } from "@/lib/whatsapp-icon";
import { buildWhatsAppQuoteUrl } from "@/lib/whatsapp";

type StorefrontProductEnhanceProps = {
  productName: string;
  slug: string;
};

const PRODUCT_TAGS = [
  "Premium print",
  "Logo customize",
  "Artwork check",
  "Pakistan delivery",
] as const;

export function StorefrontProductEnhance({
  productName,
  slug,
}: StorefrontProductEnhanceProps) {
  useEffect(() => {
    const main = document.getElementById("MainContent");
    if (!main) return;

    removeProductBreadcrumbs(main);
    removeThemeInventoryUi(main);
    removeThemeTrustIcons(main);

    const productRoot =
      main.querySelector("product-info.section-main-product") ??
      main.querySelector(".section-main-product");
    if (!productRoot) return;
    if (productRoot.querySelector(".ip-product-shop-ready")) return;

    productRoot.classList.add("ip-product-page", "ip-product-shop");

    const productGrid = main.querySelector(".product.flex");
    productGrid?.classList.add("ip-product-shop-layout");
    removeLegacyExtras(main);
    normalizeProductInfoDom(main);
    enhanceProductGallery(main);

    const info = getProductMoqInfo(slug);
    const waUrl = buildWhatsAppQuoteUrl(productName);
    const safeName = escapeHtml(productName);
    const shortMoq = shortenMoq(info.moq);

    const titleBlock = main.querySelector(".product__block--title");
    if (!titleBlock) return;

    const tags = document.createElement("ul");
    tags.className = "ip-product-tags";
    tags.setAttribute("aria-label", "Highlights");
    tags.innerHTML = PRODUCT_TAGS.map(
      (t) =>
        `<li class="ip-product-tags__item"><span class="ip-product-tags__mark" aria-hidden="true"></span><span class="ip-product-tags__text">${t}</span></li>`,
    ).join("");

    const actions = document.createElement("div");
    actions.className = "ip-product-actions";
    actions.innerHTML = `
      <a class="ip-wa-quote ip-wa-quote--primary ip-wa-quote--block ip-product-wa-btn" href="${waUrl}" target="_blank" rel="noopener noreferrer">
        ${WHATSAPP_ICON_SVG}
        <span>Order on WhatsApp</span>
      </a>
    `;

    const shopReady = document.createElement("span");
    shopReady.className = "ip-product-shop-ready";
    shopReady.hidden = true;
    actions.append(shopReady);

    const descriptionBlock = findCollapsibleByHeading(
      main,
      /product\s*description/i,
    );
    const shippingBlock = findCollapsibleByHeading(main, /shipping\s*&?\s*return/i);
    dedupeCollapsibleBlocks(main, descriptionBlock, shippingBlock);

    trimAccordionBoilerplate(descriptionBlock);
    flattenDescriptionBlock(descriptionBlock);
    if (descriptionBlock) unhideProductBlock(descriptionBlock);

    trimAccordionBoilerplate(shippingBlock);
    const shippingSection = buildShippingSection(shippingBlock);
    shippingBlock?.remove();

    const shopPrimary = document.createElement("div");
    shopPrimary.className = "ip-product-shop-primary";
    if (descriptionBlock) shopPrimary.append(descriptionBlock);
    shopPrimary.append(tags);
    shopPrimary.append(actions, createDeliverySection(shortMoq));
    if (shippingSection) shopPrimary.append(shippingSection);
    titleBlock.insertAdjacentElement("afterend", shopPrimary);

    removeOrphanProductCollapsibles(main);
    stripEmptyProductFolds(main);
    removeThemeProductFooterExtras(main);
    styleProductAccordions(main);

    const sticky = document.createElement("div");
    sticky.className = "ip-product-sticky-cta";
    sticky.innerHTML = `
      <div class="ip-product-sticky-cta__inner">
        <span class="ip-product-sticky-cta__title">${safeName}</span>
        <a class="ip-wa-quote ip-wa-quote--primary ip-wa-quote--compact" href="${waUrl}" target="_blank" rel="noopener noreferrer">
          ${WHATSAPP_ICON_SVG}
          <span>WhatsApp</span>
        </a>
      </div>
    `;
    document.body.appendChild(sticky);
    document.body.classList.add("ip-has-product-sticky-cta");

    return () => {
      sticky.remove();
      document.body.classList.remove("ip-has-product-sticky-cta");
    };
  }, [productName, slug]);

  return null;
}

function shortenMoq(moq: string): string {
  const fromMatch = moq.match(/from\s+(\d+[^.]*)/i);
  if (fromMatch?.[1]) {
    return fromMatch[1].replace(/\.$/, "").trim();
  }
  if (moq.length > 48) {
    return `${moq.slice(0, 45).trim()}…`;
  }
  return moq;
}

function trimAccordionBoilerplate(block: Element | null) {
  if (!block) return;
  block.querySelectorAll(".accordion-details__content p").forEach((p) => {
    const next = (p.textContent ?? "")
      .replace(/\s*Message us on WhatsApp[^.]*\./gi, "")
      .replace(/\s+/g, " ")
      .trim();
    if (next) p.textContent = next;
    else p.remove();
  });
}

function flattenDescriptionBlock(block: Element | null) {
  if (!block || block.querySelector(".ip-product-details")) return;

  const details = block.querySelector("details");
  const content = details?.querySelector(".accordion-details__content");
  if (!content) return;

  block.classList.add("ip-product-fold--plain");
  const wrap = document.createElement("div");
  wrap.className = "ip-product-details rte text-subtext";
  wrap.append(...Array.from(content.childNodes));

  block.replaceChildren(wrap);
}

function styleProductAccordions(main: HTMLElement) {
  main.querySelectorAll(".product__block--collapsible_tab").forEach((block) => {
    if (block.classList.contains("ip-product-fold--plain")) return;

    block.classList.add("ip-product-fold");
    const details = block.querySelector("details");
    if (!details) return;

    details.classList.add("ip-product-fold__details");

    const summary = details.querySelector("summary");
    if (!summary) return;

    summary
      .querySelectorAll("svg.icon-plus-toggle, svg.icon, .icon-plus-toggle")
      .forEach((el) => el.remove());

    if (!summary.querySelector(".ip-product-fold__icon")) {
      const icon = document.createElement("span");
      icon.className = "ip-product-fold__icon";
      icon.setAttribute("aria-hidden", "true");
      summary.appendChild(icon);
    }
  });
}

function buildShippingSection(block: Element | null): HTMLElement | null {
  if (!block) return null;

  const content =
    block.querySelector(".ip-product-shipping-body") ??
    block.querySelector(".accordion-details__content");
  const nodes = content
    ? [...content.childNodes].filter(
        (n) => (n.textContent ?? "").trim().length > 0,
      )
    : [];
  if (!nodes.length) return null;

  const section = document.createElement("section");
  section.className = "ip-product-shipping";
  section.setAttribute("aria-label", "Shipping and returns");

  const panel = document.createElement("div");
  panel.className = "ip-product-shipping-panel";

  const title = document.createElement("h2");
  title.className = "ip-product-shipping__title";
  title.textContent = "Shipping & Return";

  const body = document.createElement("div");
  body.className = "ip-product-shipping__body rte text-subtext";
  body.append(...nodes);

  panel.append(title, body);
  section.append(panel);
  return section;
}

function removeOrphanProductCollapsibles(main: HTMLElement) {
  const shop = main.querySelector(".ip-product-shop-primary");

  main
    .querySelectorAll(
      ".product__blocks-below-media .product__block--collapsible_tab",
    )
    .forEach((el) => el.remove());

  main.querySelectorAll(".product__block--collapsible_tab").forEach((block) => {
    if (shop?.contains(block)) return;
    const heading = accordionHeading(block);
    if (
      /product\s*description|shipping\s*&?\s*return/i.test(heading) &&
      block.querySelector("details")
    ) {
      block.remove();
    }
  });
}

function accordionHeading(block: Element): string {
  return (
    block.querySelector("summary h2, summary .h4, summary .h5")?.textContent ??
    ""
  )
    .replace(/\s+/g, " ")
    .trim();
}

function findCollapsibleByHeading(
  main: HTMLElement,
  pattern: RegExp,
): Element | null {
  let best: Element | null = null;
  for (const block of main.querySelectorAll(".product__block--collapsible_tab")) {
    if (!pattern.test(accordionHeading(block))) continue;
    if (block.querySelector(".ip-product-details")) return block;

    const text =
      block.querySelector(".accordion-details__content")?.textContent?.trim() ??
      "";
    if (!text) continue;

    if (!best) best = block;
    else if (
      !best.querySelector(".accordion-details__content")?.textContent?.trim()
    ) {
      best = block;
    }
  }
  return best;
}

function dedupeCollapsibleBlocks(
  main: HTMLElement,
  descriptionBlock: Element | null,
  shippingBlock: Element | null,
) {
  const keep = new Set<Element>();
  if (descriptionBlock) keep.add(descriptionBlock);
  if (shippingBlock) keep.add(shippingBlock);

  main.querySelectorAll(".product__block--collapsible_tab").forEach((block) => {
    if (keep.has(block)) return;
    const heading = accordionHeading(block);
    if (/product\s*description|shipping\s*&?\s*return/i.test(heading)) {
      block.remove();
    }
  });
}

function unhideProductBlock(block: Element) {
  block.classList.remove("hidden", "md:hidden");
  block.classList.add("ip-product-block--in-flow");
}

function createDeliverySection(shortMoq: string): HTMLElement {
  const grid = document.createElement("div");
  grid.className = "ip-product-delivery-grid";
  const cards = [
    ["Min. order", shortMoq],
    ["Lahore delivery", "3–7 working days"],
    ["Pakistan wide", "5–12 working days"],
    ["Support", "Free proof · 14-day returns"],
  ] as const;
  for (const [label, value] of cards) {
    const card = document.createElement("div");
    card.className = "ip-product-delivery-card";
    const labelEl = document.createElement("span");
    labelEl.className = "ip-product-delivery-card__label";
    labelEl.textContent = label;
    const valueEl = document.createElement("span");
    valueEl.className = "ip-product-delivery-card__value";
    valueEl.textContent = value;
    card.append(labelEl, valueEl);
    grid.append(card);
  }

  const panel = document.createElement("div");
  panel.className = "ip-product-delivery-panel";

  const section = document.createElement("section");
  section.className = "ip-product-delivery";
  section.setAttribute("aria-label", "Delivery and returns");

  const title = document.createElement("h2");
  title.className = "ip-product-delivery__title";
  title.textContent = "Delivery & returns";

  panel.append(title, grid);
  section.append(panel);
  return section;
}

function stripEmptyProductFolds(main: HTMLElement) {
  main.querySelectorAll(".product__block--collapsible_tab").forEach((block) => {
    if (
      block.querySelector(
        ".ip-product-details, .ip-product-delivery, .ip-product-shipping-body",
      )
    ) {
      return;
    }
    const content = block.querySelector(".accordion-details__content");
    if (content?.textContent?.trim()) return;
    block.remove();
  });
}

const THEME_PRODUCT_FOOTER_SELECTOR = [
  ".product__block--social_sharing",
  ".product__block--payment_info",
].join(", ");

function removeThemeProductFooterExtras(main: HTMLElement) {
  main.querySelectorAll(THEME_PRODUCT_FOOTER_SELECTOR).forEach((el) => {
    el.remove();
  });
}

function getProductBlocksRoot(main: HTMLElement): Element | null {
  return (
    main.querySelector(".product__info-container .product__blocks") ??
    main.querySelector(".product__info-container") ??
    main.querySelector(".product__blocks")
  );
}

function normalizeProductInfoDom(main: HTMLElement) {
  const info = main.querySelector(".product__info-container");
  if (!info) return;

  if (!info.querySelector(".product__blocks")) {
    const wrapper = document.createElement("div");
    wrapper.className = "product__blocks accordion-parent";
    const blocks = [...info.querySelectorAll(":scope > .product__block")];
    if (blocks.length) {
      wrapper.append(...blocks);
      info.append(wrapper);
    }
  }

  const blocks = getProductBlocksRoot(main);
  if (!blocks) return;

  normalizeCollapsibleHeadings(blocks);
}

function normalizeCollapsibleHeadings(blocks: Element) {
  blocks.querySelectorAll(".product__block--collapsible_tab").forEach((block) => {
    const summaryText =
      block.querySelector("summary")?.textContent?.replace(/\s+/g, " ").trim() ??
      "";
    const heading = block.querySelector("summary h2, summary .h4");
    if (!heading) return;

    if (/description/i.test(summaryText)) {
      heading.textContent = "Product Description";
    } else if (/shipping|return/i.test(summaryText)) {
      heading.textContent = "Shipping & Return";
    }
  });
}

function removeThemeTrustIcons(main: HTMLElement) {
  main.querySelectorAll(".product__block--icon-with-text").forEach((el) => {
    el.remove();
  });
}

function removeProductBreadcrumbs(main: HTMLElement) {
  main.querySelector(".ip-product-breadcrumbs")?.remove();
}

const THEME_INVENTORY_BLOCK_SELECTOR = [
  ".product__block--badges",
  ".product__block--price",
  ".product__block--buy_buttons",
  ".product__block--quantity_selector",
  ".product__block--variant_picker",
  ".product__block--inventory",
  ".product__block--custom_liquid",
  ".product__block--pickup_availability",
  ".product__block--meta",
].join(", ");

function removeThemeInventoryUi(main: HTMLElement) {
  main.querySelectorAll(THEME_INVENTORY_BLOCK_SELECTOR).forEach((el) => {
    el.remove();
  });

  main.querySelectorAll(".sticky-atc-bar").forEach((el) => el.remove());

  document.body.classList.remove("sticky-atc-bar-enabled");
}

function enhanceProductGallery(main: HTMLElement) {
  const gallery = main.querySelector(".product__media-gallery");
  if (!gallery) return;

  gallery.classList.add("ip-product-gallery", "ip-product-gallery--single");
  main.querySelector(".ip-product-thumbs")?.remove();

  const productRow = main.querySelector(".product.flex");
  productRow?.classList.remove(
    "product--vertical-carousel",
    "product--media-has-many",
    "product--media-has-3",
    "product--mobile-thumbs-show",
    "product--media-has-border",
  );

  gallery
    .querySelectorAll(
      ".product__media-gallery-thumbails, [id^='GalleryThumbnails-']",
    )
    .forEach((el) => el.remove());

  gallery
    .querySelectorAll(
      ".swiper-controls, .product__media-zoom, .product__media-icon",
    )
    .forEach((el) => el.remove());

  const slides = gallery.querySelectorAll(".product__media-item");
  slides.forEach((slide, index) => {
    if (index > 0) slide.remove();
  });

  const swiperViewer = gallery.querySelector(
    ".product__media-gallery-viewer.swiper",
  );
  if (swiperViewer instanceof HTMLElement) {
    swiperViewer.style.height = "";
    swiperViewer.style.removeProperty("transform");
  }

  const swiperWrapper = gallery.querySelector(
    ".product__media-list.swiper-wrapper",
  );
  if (swiperWrapper instanceof HTMLElement) {
    swiperWrapper.style.height = "";
    swiperWrapper.style.removeProperty("transform");
  }

  gallery.querySelectorAll(".product__media-item.swiper-slide").forEach((slide) => {
    if (slide instanceof HTMLElement) {
      slide.style.width = "";
      slide.style.marginRight = "";
      slide.style.height = "";
    }
  });

  const primary = gallery.querySelector(".product__media-item");
  if (primary && !primary.querySelector(".product__media-item-container")) {
    const img = primary.querySelector("img");
    if (img) {
      const container = document.createElement("div");
      container.className =
        "product__media-item-container relative flex overflow-hidden blocks-radius media-type-image";
      container.style.setProperty("--aspect-ratio", "1.0");
      const wrapper = document.createElement("div");
      wrapper.className = "block product__media media-wrapper";
      wrapper.append(img);
      container.append(wrapper);
      primary.replaceChildren(container);
    }
  }
}

function removeLegacyExtras(main: HTMLElement) {
  main.querySelector(".ip-product-extras")?.remove();
  main.querySelector(".ip-product-buy-panel")?.remove();
  main.querySelector(".ip-product-description")?.remove();
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}