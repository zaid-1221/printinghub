"use client";

import { useEffect } from "react";

/**
 * Keeps --site-header-offset in sync with the real fixed header height
 * (Stitch header on inner pages; falls back to theme sticky header).
 */
export function StorefrontHeaderOffset() {
  useEffect(() => {
    const root = document.documentElement;

    const measure = () => {
      const stitch = document.getElementById("site-header");
      const themeSection = document.querySelector<HTMLElement>(".header-section");
      const theme = document.querySelector<HTMLElement>(
        ".header-section > header.header",
      );
      const el = stitch ?? themeSection ?? theme;
      if (!el) return;
      const height = Math.ceil(el.getBoundingClientRect().height);
      root.style.setProperty("--site-header-offset", `${height}px`);
    };

    measure();
    const measureSoon = () => window.requestAnimationFrame(measure);
    measureSoon();
    window.setTimeout(measure, 120);
    window.setTimeout(measure, 480);

    const header = document.getElementById("site-header");
    const themeSection = document.querySelector(".header-section");
    const themeHeader = document.querySelector(".header-section > header.header");

    let ro: ResizeObserver | undefined;
    const target = header ?? themeSection ?? themeHeader;
    if (target && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      ro.observe(target);
    }

    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measureSoon, { passive: true });

    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measureSoon);
      ro?.disconnect();
    };
  }, []);

  return null;
}