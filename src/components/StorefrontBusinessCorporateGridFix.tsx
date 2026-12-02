"use client";

import { useEffect } from "react";

import { initClientCollectionPagination } from "@/lib/collection-pagination";

const SECTION = "#shopify-section-template--28733762044103__product-grid";
const LIST = `${SECTION} #ProductsList`;
const PER_PAGE = 11;

const SHOP_NOW_ICON =
  '<svg aria-hidden="true" class="ph-packaging__icon ph-packaging__icon--sm" fill="none" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 3.75L13.75 10L7.5 16.25" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg>';

function productMetaLabel(title: string): string {
  const t = title.toLowerCase();
  if (t.includes("booklet") || t.includes("brochure")) return "Marketing & print";
  if (t.includes("calender") || t.includes("calendar")) return "Branded calendars";
  if (t.includes("bag")) return "Retail & carry";
  if (t.includes("pen")) return "Promotional pens";
  if (t.includes("mug") || t.includes("bottle")) return "Drinkware";
  if (t.includes("usb") || t.includes("keychain")) return "Corporate gifts";
  return "Corporate merchandise";
}

function enhanceBusinessCorporateProductCards(list: ParentNode) {
  list.querySelectorAll(".f-column.product-column").forEach((column) => {
    const wrapper = column.querySelector(".product-card__wrapper");
    const info = column.querySelector(".product-card__info");
    const titleLink = column.querySelector<HTMLAnchorElement>(
      ".product-card__title a",
    );
    if (!wrapper || !info || !titleLink) return;

    wrapper.classList.add("ip-bc-packaging-card");

    const title =
      titleLink.querySelector(".reversed-link__text")?.textContent?.trim() ??
      "";
    const href = titleLink.getAttribute("href") ?? "#";

    if (!info.querySelector(".ip-bc-card__meta")) {
      const meta = document.createElement("p");
      meta.className = "ip-bc-card__meta";
      meta.textContent = productMetaLabel(title);
      info.insertBefore(meta, info.firstChild);
    }

    if (!info.querySelector(".ip-bc-card__shop")) {
      const cta = document.createElement("a");
      cta.className = "ip-bc-card__shop";
      cta.href = href;
      cta.innerHTML = `<span>Shop now</span>${SHOP_NOW_ICON}`;
      info.appendChild(cta);
    }
  });
}

/** Pagination + facet guard for Business Corporate hub (local mirror grid). */
export function StorefrontBusinessCorporateGridFix() {
  useEffect(() => {
    const list = document.querySelector(LIST);
    const container = document.querySelector(
      `${SECTION} #ProductGridContainer`,
    );
    if (!list || !container) return;

    enhanceBusinessCorporateProductCards(list);

    const form = document.querySelector<HTMLFormElement>(`${SECTION} form.face-form`);
    form?.removeAttribute("update-on-change");

    const promo = list.querySelector<HTMLElement>(".f-column.image-column");
    const products = [
      ...list.querySelectorAll<HTMLElement>(".f-column.product-column"),
    ];
    if (products.length === 0) return;

    initClientCollectionPagination({
      list: list as HTMLElement,
      container: container as HTMLElement,
      perPage: PER_PAGE,
      products,
      promo,
      paginationClass: "ip-bc-pagination",
      onAfterPageChange: () => {
        const top =
          (container as HTMLElement).getBoundingClientRect().top +
          window.scrollY -
          120;
        window.scrollTo({ top, behavior: "smooth" });
      },
    });
  }, []);

  return null;
}