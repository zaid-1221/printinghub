"use client";

import { useEffect } from "react";
import { getProductMoqInfo } from "@/lib/site-content";
import { buildWhatsAppQuoteUrl } from "@/lib/whatsapp";

type StorefrontProductExtrasProps = {
  productName: string;
  slug: string;
};

export function StorefrontProductExtras({
  productName,
  slug,
}: StorefrontProductExtrasProps) {
  useEffect(() => {
    const main = document.getElementById("MainContent");
    if (!main || main.querySelector(".ip-product-wa-quote")) return;

    const info = getProductMoqInfo(slug);
    const wrap = document.createElement("div");
    wrap.className = "ip-product-extras";
    wrap.innerHTML = `
      <div class="ip-product-wa-quote">
        <a class="ip-wa-quote ip-wa-quote--primary" href="${buildWhatsAppQuoteUrl(productName)}" target="_blank" rel="noopener noreferrer">
          <span>Get a WhatsApp quote for ${escapeHtml(productName)}</span>
        </a>
      </div>
      <aside class="ip-product-moq" aria-label="Order information">
        <p><strong>Minimum order:</strong> ${escapeHtml(info.moq)}</p>
        <p><strong>Cash on delivery:</strong> ${escapeHtml(info.cod)}</p>
      </aside>
    `;

    const buyBox =
      main.querySelector(".product__info-container") ??
      main.querySelector(".product__title")?.parentElement;
    if (buyBox) {
      buyBox.appendChild(wrap);
    } else {
      main.prepend(wrap);
    }
  }, [productName, slug]);

  return null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
