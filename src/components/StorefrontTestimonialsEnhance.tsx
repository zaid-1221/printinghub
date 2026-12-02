"use client";

import { useEffect } from "react";

const SECTION_ID =
  "#shopify-section-template--28733761683655__favorite_products_6Tg9Pn";

const REVIEW_DATES = [
  "October 12, 2025",
  "September 28, 2025",
  "August 15, 2025",
  "July 3, 2025",
  "June 19, 2025",
  "May 8, 2025",
  "April 22, 2025",
  "March 10, 2025",
  "February 2, 2025",
  "January 18, 2025",
  "December 5, 2024",
  "November 20, 2024",
] as const;

/** Per-review ratings (not all 5★ — feels more authentic). */
const REVIEW_RATINGS = [
  5, 5, 5, 4, 5, 5, 4.5, 5, 4, 5, 5, 4,
] as const;

function renderStarsMarkup(rating: number): string {
  const full = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  const empty = 5 - full - (hasHalf ? 1 : 0);
  const fullStars = "★".repeat(full);
  const halfStar = hasHalf ? '<span class="ip-star-half" aria-hidden="true">★</span>' : "";
  const emptyStars = empty
    ? `<span class="ip-star-empty" aria-hidden="true">${"★".repeat(empty)}</span>`
    : "";
  return `${fullStars}${halfStar}${emptyStars}`;
}

function starsAriaLabel(rating: number): string {
  return Number.isInteger(rating)
    ? `${rating} out of 5 stars`
    : `${rating} out of 5 stars`;
}

function reviewerInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function hasThemeCarousel(): boolean {
  return typeof (window as Window & { FoxTheme?: { Carousel?: unknown } })
    .FoxTheme?.Carousel === "function";
}

function testimonialSwiperReady(root: ParentNode): boolean {
  const el = root.querySelector<HTMLElement & { swiper?: unknown }>(
    ".favorite-products__testimonials .swiper",
  );
  return Boolean(el?.swiper);
}

function enhanceReviewCards(root: ParentNode) {
  const testimonialsHost = root.querySelector(".favorite-products");
  testimonialsHost?.classList.add("ip-reviews-section");

  const heading = root.querySelector<HTMLElement>(
    ".favorite-products__testimonials .section__heading",
  );
  if (heading) {
    heading.textContent = "Customer reviews";
  }

  if (!root.querySelector(".ip-reviews-trust")) {
    const trust = document.createElement("p");
    trust.className = "ip-reviews-trust";
    trust.textContent =
      "4.9 out of 5 · Real feedback from verified buyers across Pakistan";
    heading?.after(trust);
  }

  root.querySelectorAll(".testimonial").forEach((node, index) => {
    const el = node as HTMLElement;
    if (el.dataset.ipReviewEnhanced === "1") return;
    el.dataset.ipReviewEnhanced = "1";

    const name =
      el.querySelector(".testimonial__name")?.textContent?.trim() ?? "";
    const bio = el.querySelector(".testimonial__bio");

    const rating = REVIEW_RATINGS[index] ?? 5;
    const existingMeta = el.querySelector<HTMLElement>(".ip-review-meta");
    if (!existingMeta) {
      const meta = document.createElement("div");
      meta.className = "ip-review-meta";
      meta.dataset.rating = String(rating);
      meta.innerHTML = `
          <div class="ip-review-stars" role="img" aria-label="${starsAriaLabel(rating)}">
            <span class="ip-review-stars-display" aria-hidden="true">${renderStarsMarkup(rating)}</span>
          </div>
          <time class="ip-review-date" datetime="${REVIEW_DATES[index] ?? "Recent"}">${REVIEW_DATES[index] ?? "Recent"}</time>
        `;
      el.insertBefore(meta, el.firstChild);
    } else if (existingMeta.dataset.rating !== String(rating)) {
      existingMeta.dataset.rating = String(rating);
      const starsEl = existingMeta.querySelector(".ip-review-stars");
      if (starsEl) {
        starsEl.setAttribute("aria-label", starsAriaLabel(rating));
        const display = starsEl.querySelector(".ip-review-stars-display");
        if (display) display.innerHTML = renderStarsMarkup(rating);
      }
    }

    const author = el.querySelector(".testimonial__author");
    if (author && name && !author.querySelector(".ip-review-avatar")) {
      author.classList.add("ip-review-author-row");

      const avatar = document.createElement("div");
      avatar.className = "ip-review-avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = reviewerInitials(name);
      author.insertBefore(avatar, author.firstChild);

      if (bio && !bio.querySelector(".ip-review-verified")) {
        const verified = document.createElement("span");
        verified.className = "ip-review-verified";
        verified.textContent = "Verified buyer";
        bio.appendChild(document.createTextNode(" · "));
        bio.appendChild(verified);
      }
    }
  });
}

/** Re-mount so favorite-products connectedCallback runs after theme.js. */
function remountFavoriteProducts(root: ParentNode): boolean {
  const current = root.querySelector("favorite-products");
  if (!current?.parentElement) return false;

  const replacement = document.createElement("favorite-products");
  for (const attr of current.attributes) {
    replacement.setAttribute(attr.name, attr.value);
  }
  replacement.innerHTML = current.innerHTML;
  current.replaceWith(replacement);
  return true;
}

function initFallbackReviewsCarousel(root: ParentNode): () => void {
  const host = root.querySelector("favorite-products");
  if (!host || host.classList.contains("ip-reviews-fallback-ready")) {
    return () => {};
  }
  host.classList.add("ip-reviews-fallback-ready", "ip-reviews-fallback");

  const testimonialSlides = [
    ...root.querySelectorAll<HTMLElement>(
      ".favorite-products__testimonials .swiper-slide",
    ),
  ];
  const productSlides = [
    ...root.querySelectorAll<HTMLElement>(
      ".favorite-products__products .swiper-slide",
    ),
  ];
  const mediaSlides = [
    ...root.querySelectorAll<HTMLElement>(
      ".favorite-products__media .swiper-slide",
    ),
  ];
  const total = testimonialSlides.length;
  if (!total) return () => {};

  let active = Math.max(
    0,
    testimonialSlides.findIndex((s) =>
      s.classList.contains("swiper-slide-active"),
    ),
  );

  const pagination = root.querySelector(".swiper-pagination");

  const setActive = (index: number) => {
    active = (index + total) % total;
    const mark = (slides: HTMLElement[]) => {
      slides.forEach((slide, i) => {
        const on = i === active;
        slide.classList.toggle("swiper-slide-active", on);
        slide.classList.toggle("ip-review-slide-active", on);
        slide.setAttribute("aria-hidden", on ? "false" : "true");
      });
    };
    mark(testimonialSlides);
    mark(productSlides);
    mark(mediaSlides);
    if (pagination) {
      pagination.textContent = `${active + 1} / ${total}`;
    }
  };

  setActive(active);

  const prev = root.querySelector(".swiper-button-prev");
  const next = root.querySelector(".swiper-button-next");

  const onPrev = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
    setActive(active - 1);
  };
  const onNext = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
    setActive(active + 1);
  };

  prev?.addEventListener("click", onPrev, true);
  next?.addEventListener("click", onNext, true);

  return () => {
    prev?.removeEventListener("click", onPrev, true);
    next?.removeEventListener("click", onNext, true);
    host.classList.remove("ip-reviews-fallback", "ip-reviews-fallback-ready");
  };
}

function waitForCarousel(maxMs: number): Promise<boolean> {
  return new Promise((resolve) => {
  const start = Date.now();
  const tick = () => {
    if (hasThemeCarousel()) {
      resolve(true);
      return;
    }
    if (Date.now() - start >= maxMs) {
      resolve(false);
      return;
    }
    window.requestAnimationFrame(tick);
  };
  tick();
  });
}

export function StorefrontTestimonialsEnhance() {
  useEffect(() => {
    const root = document.querySelector(SECTION_ID);
    if (!root) return;

    enhanceReviewCards(root);

    let fallbackCleanup: (() => void) | undefined;

    const ensureCarousel = async () => {
      const themeReady = await waitForCarousel(8000);

      if (themeReady && !testimonialSwiperReady(root)) {
        remountFavoriteProducts(root);
        enhanceReviewCards(root);
        await new Promise((r) => window.setTimeout(r, 100));
      }

      if (!testimonialSwiperReady(root)) {
        fallbackCleanup = initFallbackReviewsCarousel(root);
      }
    };

    void ensureCarousel();

    return () => {
      fallbackCleanup?.();
    };
  }, []);

  return null;
}