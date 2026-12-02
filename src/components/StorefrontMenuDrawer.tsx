"use client";

import { useEffect } from "react";

declare global {
  // FoxTheme theme.js (autonomous script, not a module).
  // eslint-disable-next-line no-var
  var DrawerComponent:
    | (new () => HTMLElement & {
        prepareToShow?(): void;
        handleAfterHide?(): void;
      })
    | undefined;
}

function headerScript(): HTMLScriptElement | null {
  return document.querySelector('script[src*="/header.js"]');
}

/** Let header.js register menu-drawer before our fallback (avoids duplicate define). */
async function waitForHeaderScript(maxMs = 20_000): Promise<void> {
  const deadline = Date.now() + maxMs;
  while (Date.now() < deadline) {
    const script = headerScript();
    if (!script) {
      await new Promise((r) => window.setTimeout(r, 50));
      continue;
    }
    if (script.dataset.shopifyPriorityLoaded === "true") {
      return;
    }
    await new Promise<void>((resolve) => {
      const done = () => resolve();
      script.addEventListener("load", done, { once: true });
      script.addEventListener("error", done, { once: true });
      window.setTimeout(done, maxMs);
    });
    return;
  }
}

function defineMenuDrawerIfMissing() {
  if (customElements.get("menu-drawer") || typeof DrawerComponent !== "function") {
    return;
  }

  class MenuDrawer extends DrawerComponent {
    get header() {
      return this.closest("header");
    }

    get requiresBodyAppended() {
      return false;
    }

    prepareToShow() {
      super.prepareToShow?.();
      document.documentElement.style.setProperty(
        "--viewport-height",
        `${window.innerHeight}px`,
      );
      const header = this.header;
      if (header) {
        document.documentElement.style.setProperty(
          "--header-bottom-position",
          `${Math.round(header.getBoundingClientRect().bottom)}px`,
        );
      }
      document.dispatchEvent(
        new CustomEvent("menu-drawer:open", { bubbles: true }),
      );
    }

    handleAfterHide() {
      super.handleAfterHide?.();
      window.setTimeout(() => {
        this.querySelectorAll("details[is=menu-drawer-details]").forEach(
          (menu) => {
            const details = menu as HTMLElement & {
              onCloseButtonClick?: () => void;
            };
            details.onCloseButtonClick?.();
          },
        );
      });
    }
  }

  customElements.define("menu-drawer", MenuDrawer);
}

/**
 * Injected Shopify header HTML does not always upgrade menu-drawer when header.js
 * races theme.js. Define the element after DrawerComponent exists; toggles stay on
 * ModalComponent listeners (do not add duplicate click handlers).
 */
export function StorefrontMenuDrawer() {
  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 80;

    const trySetup = () => {
      if (cancelled) return;
      defineMenuDrawerIfMissing();
      if (customElements.get("menu-drawer")) return;
      attempts += 1;
      if (attempts < maxAttempts) window.setTimeout(trySetup, 100);
    };

    void waitForHeaderScript().then(() => {
      if (!cancelled) trySetup();
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}