"use client";

import { useEffect } from "react";

const CATEGORY_SLIDER =
  ".storefront section.section-collection-list-slider:not(.ip-corporate-catalog-section)";

type CollectionListEl = HTMLElement & {
  init?: () => void;
  sliderInstance?: false | { slider?: { update?: () => void } };
};

function hasThemeCarousel(): boolean {
  return typeof (window as Window & { FoxTheme?: { Carousel?: unknown } })
    .FoxTheme?.Carousel === "function";
}

function carouselReady(section: Element): boolean {
  const host = section.querySelector("collection-list");
  if (!host) return true;
  if (host.classList.contains("swiper")) return true;
  const items = section.querySelector(".collection-list__items");
  return items?.classList.contains("swiper-wrapper") === true;
}

function remountCollectionList(current: CollectionListEl): void {
  const replacement = document.createElement("collection-list");
  for (const attr of current.attributes) {
    replacement.setAttribute(attr.name, attr.value);
  }
  replacement.innerHTML = current.innerHTML;
  current.replaceWith(replacement);
}

function reviveCollectionListInits(sections: Element[]): void {
  for (const section of sections) {
    const list = section.querySelector<CollectionListEl>("collection-list");
    if (!list || carouselReady(section)) continue;
    if (typeof list.init === "function") {
      list.init();
      continue;
    }
    if (customElements.get("collection-list")) {
      remountCollectionList(list);
    }
  }
}

function updateSwiperLayouts(sections: Element[]): void {
  for (const section of sections) {
    const list = section.querySelector<CollectionListEl>("collection-list");
    const instance = list?.sliderInstance;
    if (instance && typeof instance === "object") {
      instance.slider?.update?.();
    }
  }
}

function findCollectionListScript(): string | null {
  for (const script of document.scripts) {
    if (script.src.includes("collection-list.js")) {
      return script.src;
    }
  }
  return null;
}

function loadScript(src: string): Promise<void> {
  if (document.querySelector(`script[src="${src}"][data-ip-collection-list-loaded]`)) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.dataset.ipCollectionListLoaded = "pending";
    script.onload = () => {
      script.dataset.ipCollectionListLoaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(script);
  });
}

function waitForCarousel(maxMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    const start = Date.now();
    const tick = () => {
      if (hasThemeCarousel() && customElements.get("collection-list")) {
        resolve(true);
        return;
      }
      if (Date.now() - start >= maxMs) {
        resolve(false);
        return;
      }
      requestAnimationFrame(tick);
    };
    tick();
  });
}

function initCategoryCarouselMobileScrollHints(
  sections: Element[],
): () => void {
  const mql = window.matchMedia("(max-width: 767.98px)");
  const scrollers = new Map<HTMLElement, () => void>();

  const unbindAll = () => {
    for (const [el, onScroll] of scrollers) {
      el.removeEventListener("scroll", onScroll);
      el.classList.remove("swipe--begin", "swipe--end");
    }
    scrollers.clear();
  };

  const bindScroller = (el: HTMLElement) => {
    if (scrollers.has(el)) return;

    const onScroll = () => {
      const { scrollLeft, clientWidth, scrollWidth } = el;
      const scrollable = scrollWidth > clientWidth + 2;
      const atStart = !scrollable || scrollLeft <= 1;
      const atEnd =
        !scrollable || Math.ceil(scrollLeft + clientWidth) >= scrollWidth - 1;
      el.classList.toggle("swipe--begin", atStart);
      el.classList.toggle("swipe--end", atEnd);
    };

    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    scrollers.set(el, onScroll);
  };

  const bind = () => {
    unbindAll();
    if (!mql.matches) return;

    for (const section of sections) {
      const list = section.querySelector<HTMLElement>(
        "collection-list.swipe-mobile",
      );
      if (list) bindScroller(list);
    }
  };

  const onMqChange = () => bind();
  bind();
  mql.addEventListener("change", onMqChange);

  return () => {
    mql.removeEventListener("change", onMqChange);
    unbindAll();
  };
}

/**
 * Category icon row above the footer is injected via React HTML; theme
 * collection-list.js only upgrades on full reload unless we remount / re-init.
 */
export function StorefrontProductCategoryCarouselEnhance() {
  useEffect(() => {
    let cancelled = false;
    let cleanupScrollHints: (() => void) | undefined;

    const ensureCarousels = async () => {
      const sections = [
        ...document.querySelectorAll(CATEGORY_SLIDER),
      ] as Element[];
      if (!sections.length) return;

      cleanupScrollHints?.();
      cleanupScrollHints = initCategoryCarouselMobileScrollHints(sections);

      if (!customElements.get("collection-list")) {
        const src = findCollectionListScript();
        if (src) {
          try {
            await loadScript(src);
          } catch {
            // CSS horizontal-scroll fallback still applies.
          }
        }
      }

      const ready = await waitForCarousel(8000);
      if (cancelled) return;

      if (ready) {
        reviveCollectionListInits(sections);
        await new Promise((r) => window.setTimeout(r, 120));
        if (cancelled) return;
        reviveCollectionListInits(sections);
        requestAnimationFrame(() => {
          if (cancelled) return;
          updateSwiperLayouts(sections);
          cleanupScrollHints?.();
          cleanupScrollHints = initCategoryCarouselMobileScrollHints(sections);
        });
      }
    };

    void ensureCarousels();

    return () => {
      cancelled = true;
      cleanupScrollHints?.();
    };
  }, []);

  return null;
}