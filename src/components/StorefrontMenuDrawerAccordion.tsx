"use client";

import { useEffect } from "react";

const MOBILE_MQ = "(max-width: 1023px)";
const EXPANDED_CLASS = "ip-menu-drawer-acc-expanded";
const ACCORDION_CLASS = "menu-drawer--accordion";
/** Keep in sync with --ip-menu-drawer-acc-duration in storefront-overrides.css */
const PANEL_MS = 400;

function queryTopLevelDetails(drawer: ParentNode) {
  return drawer.querySelectorAll<HTMLDetailsElement>(
    "details.ip-menu-drawer-acc[level=top], details[is=menu-drawer-details][level=top]",
  );
}

function bindDrawer(drawer: HTMLElement) {
  drawer.classList.add(ACCORDION_CLASS);

  const mq = window.matchMedia(MOBILE_MQ);

  const clearSlideState = () => {
    drawer.querySelectorAll("[data-parent].active").forEach((node) => {
      node.classList.remove("active");
    });
  };

  const collapsePanel = (
    details: HTMLDetailsElement,
    instant = false,
  ): Promise<void> => {
    const summary = details.querySelector("summary");
    const panel = details.querySelector<HTMLElement>(".menu-drawer__submenu");
    details.classList.remove(EXPANDED_CLASS);
    summary?.setAttribute("aria-expanded", "false");
    details.classList.remove("active", "open");

    if (instant || !panel) {
      details.removeAttribute("open");
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        panel.removeEventListener("transitionend", onTransitionEnd);
        details.removeAttribute("open");
        resolve();
      };
      const onTransitionEnd = (event: TransitionEvent) => {
        if (event.target !== panel) return;
        if (
          event.propertyName === "grid-template-rows" ||
          event.propertyName === "max-height"
        ) {
          finish();
        }
      };
      panel.addEventListener("transitionend", onTransitionEnd);
      window.setTimeout(finish, PANEL_MS + 60);
    });
  };

  const expandPanel = (details: HTMLDetailsElement) => {
    const summary = details.querySelector("summary");
    details.setAttribute("open", "");
    details.classList.add("active");
    summary?.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        details.classList.add(EXPANDED_CLASS);
      });
    });
  };

  const closeAll = (instant = true) => {
    queryTopLevelDetails(drawer).forEach((details) => {
      void collapsePanel(details, instant);
    });
    clearSlideState();
  };

  const onClickCapture = (event: MouseEvent) => {
    if (!mq.matches) return;
    if (!drawer.contains(event.target as Node)) return;

    const target = event.target;
    if (!(target instanceof Element)) return;

    const back = target.closest(".menu-drawer__item-back-link");
    if (back) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      void closeAll(false);
      return;
    }

    const summary = target.closest(
      "details[level=top] > summary.menu-drawer__item-link-heading",
    );
    if (!(summary instanceof HTMLElement)) return;

    const details = summary.parentElement;
    if (!(details instanceof HTMLDetailsElement)) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    const willOpen =
      !details.hasAttribute("open") || !details.classList.contains(EXPANDED_CLASS);

    queryTopLevelDetails(drawer).forEach((item) => {
      if (item === details) return;
      if (item.hasAttribute("open") || item.classList.contains(EXPANDED_CLASS)) {
        void collapsePanel(item);
      }
    });

    clearSlideState();

    if (willOpen) {
      expandPanel(details);
    } else {
      void collapsePanel(details);
    }
  };

  drawer.addEventListener("click", onClickCapture, true);

  const observer = new MutationObserver(() => {
    if (drawer.hasAttribute("hidden")) closeAll(true);
  });
  observer.observe(drawer, { attributes: true, attributeFilter: ["hidden"] });

  return () => {
    drawer.removeEventListener("click", onClickCapture, true);
    observer.disconnect();
  };
}

/**
 * Mobile menu drawer: expand child links inline (accordion) instead of sliding
 * a full-screen submenu panel (theme default).
 */
export function StorefrontMenuDrawerAccordion() {
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let attempts = 0;
    const maxAttempts = 80;

    const attach = () => {
      const drawer = document.querySelector<HTMLElement>("menu-drawer#MenuDrawer");
      if (!drawer) {
        attempts += 1;
        if (attempts < maxAttempts) {
          window.setTimeout(attach, 100);
        }
        return;
      }
      if (cleanup) cleanup();
      cleanup = bindDrawer(drawer);
    };

    attach();

    return () => {
      cleanup?.();
    };
  }, []);

  return null;
}