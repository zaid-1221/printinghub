"use client";

import { useEffect } from "react";

import {
  DEFAULT_COLLECTION_PER_PAGE,
  initClientCollectionPagination,
} from "@/lib/collection-pagination";

const GRID =
  ".storefront.collection-template [id$='__product-grid']";

/** Client-side pagination for mirrored collection pages (e.g. shop all). */
export function StorefrontCollectionPaginationFix() {
  useEffect(() => {
    const section = document.querySelector(GRID);
    const list = section?.querySelector<HTMLElement>("#ProductsList");
    const container = section?.querySelector<HTMLElement>(
      "#ProductGridContainer",
    );
    if (!list || !container) return;

    const products = [
      ...list.querySelectorAll<HTMLElement>(".f-column.product-column"),
    ];
    if (products.length === 0) return;

    initClientCollectionPagination({
      list,
      container,
      perPage: DEFAULT_COLLECTION_PER_PAGE,
      products,
      paginationClass: "ip-collection-pagination",
      onAfterPageChange: () => {
        const top =
          container.getBoundingClientRect().top + window.scrollY - 120;
        window.scrollTo({ top, behavior: "smooth" });
      },
    });
  }, []);

  return null;
}