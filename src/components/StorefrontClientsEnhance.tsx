"use client";

import { useEffect } from "react";

const SECTION_ID =
  "#shopify-section-template--28733761683655__scrolling_promotion_WjMcwW";
const ENHANCE_VERSION = "4";

function unwrapMarquee(inner: Element, marquee: Element) {
  const track = marquee.parentElement;
  if (track?.classList.contains("ip-clients-marquee-wrap")) {
    track.parentElement?.insertBefore(marquee, track);
    track.remove();
  }
  inner.querySelector(".ip-clients-bar")?.remove();
}

function buildClientsLayout(inner: Element, marquee: Element) {
  const bar = document.createElement("div");
  bar.className = "ip-clients-bar";

  const header = document.createElement("header");
  header.className = "ip-clients-header";
  header.innerHTML = `
      <h2 class="ip-clients-title">Trusted by leading brands</h2>
    `;

  const track = document.createElement("div");
  track.className = "ip-clients-marquee-wrap";

  inner.insertBefore(bar, marquee);
  bar.appendChild(header);
  bar.appendChild(track);
  track.appendChild(marquee);

  marquee.classList.remove("scrolling-promotion--right");
  marquee.classList.add("scrolling-promotion--left");
}

function enhanceClientsStrip(root: ParentNode) {
  const section = root as HTMLElement;
  const inner = section.querySelector(".section--scrolling-promotion");
  const marquee = inner?.querySelector("scrolling-promotion");
  if (!inner || !marquee) return;

  const version = section.dataset.ipClientsEnhanced;
  const hasStackHeader = Boolean(inner.querySelector(".ip-clients-header"));

  if (version !== ENHANCE_VERSION || !hasStackHeader) {
    unwrapMarquee(inner, marquee);
    buildClientsLayout(inner, marquee);
    section.dataset.ipClientsEnhanced = ENHANCE_VERSION;
  }

  marquee.querySelectorAll(".promotion__item-image img").forEach((img) => {
    const alt = img.getAttribute("alt");
    if (!alt || alt === "Printing Hub") {
      img.setAttribute("alt", "Client brand logo");
    }
  });

  marquee.querySelectorAll(".promotion__item-wrap, .media-wrapper").forEach((el) => {
    const node = el as HTMLElement;
    node.style.background = "transparent";
    node.style.boxShadow = "none";
  });
}

export function StorefrontClientsEnhance() {
  useEffect(() => {
    const root = document.querySelector(SECTION_ID);
    if (!root) return;
    enhanceClientsStrip(root);
  }, []);

  return null;
}