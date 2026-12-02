"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const StorefrontMotionEnhance = dynamic(
  () =>
    import("@/components/StorefrontMotionEnhance").then((m) => ({
      default: m.StorefrontMotionEnhance,
    })),
  { ssr: false },
);

const StorefrontPromotionTypewriter = dynamic(
  () =>
    import("@/components/StorefrontPromotionTypewriter").then((m) => ({
      default: m.StorefrontPromotionTypewriter,
    })),
  { ssr: false },
);

const StorefrontFaqAccordions = dynamic(
  () =>
    import("@/components/StorefrontFaqAccordions").then((m) => ({
      default: m.StorefrontFaqAccordions,
    })),
  { ssr: false },
);

const StorefrontClientsEnhance = dynamic(
  () =>
    import("@/components/StorefrontClientsEnhance").then((m) => ({
      default: m.StorefrontClientsEnhance,
    })),
  { ssr: false },
);

const StorefrontTestimonialsEnhance = dynamic(
  () =>
    import("@/components/StorefrontTestimonialsEnhance").then((m) => ({
      default: m.StorefrontTestimonialsEnhance,
    })),
  { ssr: false },
);

const StorefrontHomeMarketingEnhance = dynamic(
  () =>
    import("@/components/StorefrontHomeMarketingEnhance").then((m) => ({
      default: m.StorefrontHomeMarketingEnhance,
    })),
  { ssr: false },
);

function scheduleIdle(cb: () => void, timeoutMs: number): () => void {
  if (typeof requestIdleCallback === "function") {
    const id = requestIdleCallback(cb, { timeout: timeoutMs });
    return () => cancelIdleCallback(id);
  }
  const t = window.setTimeout(cb, 1);
  return () => clearTimeout(t);
}

/**
 * Stagger home-only client work: hero polish first (idle), below-fold after scroll/idle.
 * Keeps initial hydration off the critical path for collection grids / FAQ / marketing blocks.
 */
export function StorefrontHomeEnhancements() {
  const [aboveFold, setAboveFold] = useState(false);
  const [belowFold, setBelowFold] = useState(false);

  useEffect(() => {
    return scheduleIdle(() => setAboveFold(true), 1_200);
  }, []);

  useEffect(() => {
    if (!aboveFold) return;

    let done = false;
    const unlock = () => {
      if (done) return;
      done = true;
      setBelowFold(true);
    };

    const cancelIdle = scheduleIdle(unlock, 2_500);
    const onScroll = () => unlock();
    window.addEventListener("scroll", onScroll, { once: true, passive: true });
    const fallback = window.setTimeout(unlock, 3_000);

    return () => {
      cancelIdle();
      clearTimeout(fallback);
      window.removeEventListener("scroll", onScroll);
    };
  }, [aboveFold]);

  if (!aboveFold) {
    return null;
  }

  return (
    <>
      <StorefrontMotionEnhance />
      <StorefrontPromotionTypewriter />
      {belowFold ? (
        <>
          <StorefrontFaqAccordions />
          <StorefrontClientsEnhance />
          <StorefrontTestimonialsEnhance />
          <StorefrontHomeMarketingEnhance />
        </>
      ) : null}
    </>
  );
}