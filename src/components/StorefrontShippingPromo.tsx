"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const PROMO_MESSAGES = [
  "Free Local Shipping over 2500 Rs.",
  "Premium Printing & Packaging",
  "Nationwide Delivery — Pakistan",
  "Custom Business & Wedding Prints",
  "Book an Appointment Today",
] as const;

const ROTATE_MS = 4500;
const FADE_MS = 450;

export function StorefrontShippingPromo() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [mounted, setMounted] = useState(false);

  const text = PROMO_MESSAGES[index]!;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let fadeTimeout: ReturnType<typeof setTimeout> | undefined;

    const interval = setInterval(() => {
      if (reduced) {
        setIndex((i) => (i + 1) % PROMO_MESSAGES.length);
        return;
      }

      setVisible(false);
      fadeTimeout = setTimeout(() => {
        setIndex((i) => (i + 1) % PROMO_MESSAGES.length);
        setVisible(true);
      }, FADE_MS);
    }, ROTATE_MS);

    return () => {
      clearInterval(interval);
      if (fadeTimeout) {
        clearTimeout(fadeTimeout);
      }
    };
  }, []);

  if (!mounted) {
    return null;
  }

  return createPortal(
    <aside
      className="ip-shipping-promo"
      role="status"
      aria-live="polite"
      aria-label={text}
    >
      <span
        className={`ip-shipping-promo__text${visible ? " is-visible" : ""}`}
      >
        {text}
      </span>
    </aside>,
    document.body,
  );
}