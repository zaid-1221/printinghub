"use client";

import { useEffect } from "react";

const SELECTOR = ".storefront .promo-headline-typewriter";

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function StorefrontPromotionTypewriter() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(SELECTOR);
    if (!root) return;

    const raw = root.dataset.promoTypewriter ?? root.textContent?.trim() ?? "";
    const phrases = raw
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!phrases.length) return;

    const longest = phrases.reduce((a, b) => (a.length >= b.length ? a : b));

    if (prefersReducedMotion()) {
      root.textContent = phrases[0];
      return;
    }

    root.replaceChildren();

    const measure = document.createElement("span");
    measure.className = "promo-typewriter-measure";
    measure.setAttribute("aria-hidden", "true");
    measure.textContent = longest;

    const face = document.createElement("span");
    face.className = "promo-typewriter-face";

    const text = document.createElement("span");
    text.className = "promo-typewriter-text";

    const cursor = document.createElement("span");
    cursor.className = "promo-typewriter-cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.textContent = "|";

    face.append(text, cursor);
    root.append(measure, face);
    root.setAttribute("aria-live", "polite");

    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const schedule = (ms: number, fn: () => void) => {
      timer = setTimeout(() => {
        if (cancelled) return;
        fn();
      }, ms);
    };

    const typeMs = 58;
    const deleteMs = 32;
    const holdMs = 2400;
    const betweenMs = 420;

    const step = () => {
      const phrase = phrases[phraseIndex]!;
      if (!deleting) {
        charIndex += 1;
        text.textContent = phrase.slice(0, charIndex);
        if (charIndex >= phrase.length) {
          deleting = true;
          schedule(holdMs, step);
          return;
        }
        schedule(typeMs, step);
        return;
      }

      charIndex -= 1;
      text.textContent = phrase.slice(0, charIndex);
      if (charIndex <= 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        schedule(betweenMs, step);
        return;
      }
      schedule(deleteMs, step);
    };

    schedule(350, step);

    return () => {
      cancelled = true;
      if (timer !== null) clearTimeout(timer);
    };
  }, []);

  return null;
}