"use client";

import { useEffect } from "react";

const ROOT = ".storefront";
const IO_MARGIN = "0px 0px -80px 0px";
const COLLECTION_PRODUCT_MOTION = `${ROOT}.collection-template [id$="__product-grid"] .product-card__image-wrapper motion-element`;

type MotionElement = HTMLElement & {
  refreshAnimation?: () => void;
  initialize?: () => Promise<void>;
};

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isInViewport(el: Element): boolean {
  const rect = el.getBoundingClientRect();
  return rect.top < window.innerHeight - 80 && rect.bottom > 0;
}

function wake(el: MotionElement): void {
  if (el.hasAttribute("data-initialized")) return;
  if (typeof el.refreshAnimation === "function") {
    el.refreshAnimation();
    return;
  }
  void el.initialize?.();
}

function reviveVisibleMotionElements(scope: ParentNode = document): void {
  scope.querySelectorAll<MotionElement>(`${ROOT} motion-element`).forEach((el) => {
    if (el.hasAttribute("data-initialized")) return;
    if (!el.offsetParent) return;
    if (isInViewport(el)) wake(el);
  });
}

/** Mobile scroll: theme zoom-out can leave card motion at opacity 0 when re-entering the viewport. */
function fixStuckCollectionProductMotion(): void {
  document.querySelectorAll<MotionElement>(COLLECTION_PRODUCT_MOTION).forEach((el) => {
    if (!isInViewport(el)) return;
    if (parseFloat(getComputedStyle(el).opacity) > 0.05) return;
    if (typeof el.refreshAnimation === "function") {
      el.refreshAnimation();
      return;
    }
    el.style.opacity = "1";
    el.style.visibility = "visible";
    el.style.transform = "none";
  });
}

function waitForMotionTheme(): Promise<void> {
  return new Promise((resolve) => {
    const ready = () =>
      customElements.get("motion-element") && window.FoxTheme?.Motion?.animate;
    if (ready()) {
      resolve();
      return;
    }
    const started = performance.now();
    const tick = () => {
      if (ready() || performance.now() - started > 12_000) {
        resolve();
        return;
      }
      requestAnimationFrame(tick);
    };
    tick();
  });
}

declare global {
  interface Window {
    FoxTheme?: {
      Motion?: { animate: unknown };
    };
  }
}

/**
 * Theme motion-element IntersectionObserver can miss nodes (lazy images, React HTML
 * injection timing). Re-trigger fade-up / zoom animations for every in-view element.
 */
export function StorefrontMotionEnhance() {
  useEffect(() => {
    let io: IntersectionObserver | null = null;
    let onScroll: (() => void) | null = null;
    let retryTimer: number | null = null;
    let pollInterval: number | null = null;
    let pollStop: number | null = null;
    let onScrollEnd: (() => void) | null = null;
    let cancelled = false;

    const observeAll = () => {
      io?.disconnect();
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            wake(entry.target as MotionElement);
          });
        },
        { rootMargin: IO_MARGIN },
      );
      document.querySelectorAll(`${ROOT} motion-element`).forEach((el) => io!.observe(el));
    };

    void (async () => {
      await waitForMotionTheme();
      if (cancelled || prefersReducedMotion()) return;

      await new Promise<void>((r) => {
        requestAnimationFrame(() => requestAnimationFrame(() => r()));
      });
      if (cancelled) return;

      reviveVisibleMotionElements();
      fixStuckCollectionProductMotion();
      observeAll();

      onScroll = () => {
        window.requestAnimationFrame(() => {
          reviveVisibleMotionElements();
          fixStuckCollectionProductMotion();
        });
      };
      window.addEventListener("scroll", onScroll, { passive: true });

      onScrollEnd = () => {
        reviveVisibleMotionElements();
        fixStuckCollectionProductMotion();
      };
      window.addEventListener("scrollend", onScrollEnd, { passive: true });

      retryTimer = window.setTimeout(() => {
        reviveVisibleMotionElements();
        observeAll();
      }, 2500);

      pollInterval = window.setInterval(reviveVisibleMotionElements, 1200);
      pollStop = window.setTimeout(() => {
        if (pollInterval !== null) clearInterval(pollInterval);
      }, 12_000);
    })();

    return () => {
      cancelled = true;
      io?.disconnect();
      if (onScroll) window.removeEventListener("scroll", onScroll);
      if (onScrollEnd) window.removeEventListener("scrollend", onScrollEnd);
      if (retryTimer !== null) clearTimeout(retryTimer);
      if (pollInterval !== null) clearInterval(pollInterval);
      if (pollStop !== null) clearTimeout(pollStop);
    };
  }, []);

  return null;
}