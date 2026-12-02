"use client";

import { useEffect } from "react";

const ROLL_OPEN_CLASS = "dropdown__container--roll-open";
const ACTIVE_CLASS = "details-dropdown--active";
const CLOSING_CLASS = "details-dropdown--closing";
/** Keep in sync with --nav-dropdown-duration in storefront-overrides.css (0.85s). */
const ROLL_TRANSITION_MS = 900;

/**
 * Shopify theme dropdowns rely on customized built-in elements that do not
 * upgrade when header HTML is injected from React. This wires hover + click
 * without navigating away via summary data-link.
 */
export function StorefrontNavDropdowns() {
  useEffect(() => {
    const root = document.querySelector(".storefront");
    if (!root) return;

    const mq = window.matchMedia("(min-width: 1024px)");

    const items = root.querySelectorAll<HTMLDetailsElement>(
      'details[is="details-dropdown"][trigger="hover"]',
    );

    const cleanups: Array<() => void> = [];

    const closeOthers = (current: HTMLDetailsElement) => {
      items.forEach((item) => {
        if (item === current) return;
        item.removeAttribute("open");
        item.classList.remove(ACTIVE_CLASS);
        item.querySelector(".dropdown")?.removeAttribute("open");
        item
          .querySelector(".dropdown__container")
          ?.classList.remove(ROLL_OPEN_CLASS);
      });
    };

    items.forEach((details) => {
      const summary = details.querySelector("summary");
      if (!summary) return;

      const dropdown = details.querySelector(".dropdown");
      const item = details.closest("li");
      let closeTimer: ReturnType<typeof setTimeout> | null = null;
      let cancelRollClose: (() => void) | null = null;
      const closeDelayMs = 220;

      const panel = () =>
        dropdown?.querySelector<HTMLElement>(".dropdown__container");

      const clearCloseTimer = () => {
        if (closeTimer !== null) {
          clearTimeout(closeTimer);
          closeTimer = null;
        }
      };

      const abortRollClose = () => {
        cancelRollClose?.();
        cancelRollClose = null;
      };

      const stripOpenState = () => {
        details.removeAttribute("open");
        details.classList.remove(ACTIVE_CLASS);
        dropdown?.removeAttribute("open");
        summary.removeAttribute("open");
        panel()?.classList.remove(ROLL_OPEN_CLASS);
      };

      /** Red pill / label only — keep `open` until roll animation ends. */
      const clearNavHighlight = () => {
        details.classList.remove(ACTIVE_CLASS);
      };

      const playRollOpen = () => {
        const container = panel();
        if (!container) return;
        container.classList.remove(ROLL_OPEN_CLASS);
        void container.offsetHeight;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            container.classList.add(ROLL_OPEN_CLASS);
          });
        });
      };

      const playRollClose = () => {
        const container = panel();
        if (!container) return;

        const panelOpen = container.classList.contains(ROLL_OPEN_CLASS);
        const navMarkedOpen =
          details.hasAttribute("open") ||
          details.classList.contains(ACTIVE_CLASS);

        if (!panelOpen && !navMarkedOpen) return;

        if (!panelOpen) {
          stripOpenState();
          return;
        }

        abortRollClose();

        clearNavHighlight();
        details.classList.add(CLOSING_CLASS);
        if (!details.hasAttribute("open")) {
          details.setAttribute("open", "");
          dropdown?.setAttribute("open", "");
        }

        container.classList.remove(ROLL_OPEN_CLASS);
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          cancelRollClose = null;
          container.removeEventListener("transitionend", onTransitionEnd);
          details.classList.remove(CLOSING_CLASS);
          stripOpenState();
        };
        const onTransitionEnd = (event: TransitionEvent) => {
          if (event.target !== container) return;
          if (
            event.propertyName === "grid-template-rows" ||
            event.propertyName === "max-height"
          ) {
            finish();
          }
        };
        container.addEventListener("transitionend", onTransitionEnd);
        const safetyTimer = window.setTimeout(
          finish,
          ROLL_TRANSITION_MS + 80,
        );
        cancelRollClose = () => {
          if (finished) return;
          finished = true;
          container.removeEventListener("transitionend", onTransitionEnd);
          window.clearTimeout(safetyTimer);
          details.classList.remove(CLOSING_CLASS);
        };
      };

      const openMenu = () => {
        if (!mq.matches) return;
        clearCloseTimer();
        abortRollClose();
        closeOthers(details);
        details.classList.remove(CLOSING_CLASS);
        details.classList.add(ACTIVE_CLASS);
        details.setAttribute("open", "");
        dropdown?.setAttribute("open", "");
        const container = panel();
        if (container?.classList.contains(ROLL_OPEN_CLASS)) return;
        playRollOpen();
      };

      const scheduleClose = () => {
        if (!mq.matches) return;
        clearCloseTimer();
        closeTimer = setTimeout(() => playRollClose(), closeDelayMs);
      };

      const onSummaryClick = (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
        const willOpen = !details.hasAttribute("open");
        closeOthers(details);
        if (willOpen) openMenu();
        else {
          clearCloseTimer();
          playRollClose();
        }
      };

      const hoverTargets = [item, details, dropdown].filter(
        (node): node is HTMLElement => node instanceof HTMLElement,
      );

      const onEnter = () => openMenu();
      const onLeave = (event: MouseEvent) => {
        const next = event.relatedTarget;
        if (next instanceof Node) {
          const stillInside = hoverTargets.some(
            (node) => node === next || node.contains(next),
          );
          if (stillInside) return;
        }
        scheduleClose();
      };

      summary.addEventListener("click", onSummaryClick, true);
      for (const node of hoverTargets) {
        node.addEventListener("mouseenter", onEnter);
        node.addEventListener("mouseleave", onLeave);
        cleanups.push(() => {
          node.removeEventListener("mouseenter", onEnter);
          node.removeEventListener("mouseleave", onLeave);
        });
      }

      cleanups.push(() => {
        summary.removeEventListener("click", onSummaryClick, true);
        clearCloseTimer();
        abortRollClose();
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return null;
}