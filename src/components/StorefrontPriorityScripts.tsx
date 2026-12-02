"use client";

import { useEffect } from "react";

function existingScript(src: string): HTMLScriptElement | null {
  return document.querySelector(`script[src="${src}"]`);
}

function loadScript(src: string): Promise<void> {
  const found = existingScript(src);
  if (found?.dataset.shopifyPriorityLoaded === "true") {
    return Promise.resolve();
  }

  if (found) {
    return new Promise((resolve, reject) => {
      if (found.dataset.shopifyPriorityLoaded === "true") {
        resolve();
        return;
      }
      found.addEventListener("load", () => resolve(), { once: true });
      found.addEventListener(
        "error",
        () => reject(new Error(`Failed to load ${src}`)),
        { once: true },
      );
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.dataset.shopifyPriorityLoaded = "pending";
    script.onload = () => {
      script.dataset.shopifyPriorityLoaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(script);
  });
}

/**
 * FoxTheme header.js defines MenuDrawer (extends DrawerComponent from theme.js).
 * Parallel script tags can run header.js before theme.js and leave menu-drawer undefined.
 */
export function StorefrontPriorityScripts({ urls }: { urls: readonly string[] }) {
  useEffect(() => {
    let cancelled = false;

    (async () => {
      for (const url of urls) {
        if (cancelled) return;
        try {
          await loadScript(url);
        } catch {
          // Remaining theme features may still work; menu drawer has a client fallback.
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [urls]);

  return null;
}