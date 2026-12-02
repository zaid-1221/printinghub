"use client";

import { useEffect } from "react";
import { wireStorefrontFaqAccordions } from "@/lib/theme-faq-accordion";

const FAQ_ROOT = ".storefront .section--collapsible-tabs .accordion-parent";

export function StorefrontFaqAccordions() {
  useEffect(() => {
    const parent = document.querySelector(FAQ_ROOT);
    if (!parent) return;
    return wireStorefrontFaqAccordions(parent);
  }, []);

  return null;
}