"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { CartDrawerContent } from "@/components/CartDrawerContent";

const CART_QUERY = "cart";
const CART_QUERY_VALUE = "open";

function cartOpenFromSearch(search: string): boolean {
  return new URLSearchParams(search).get(CART_QUERY) === CART_QUERY_VALUE;
}

export function CartDrawer() {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  /** Kept in sync with `window.location.search` (avoids `useSearchParams` + Suspense vs Activity mismatch). */
  const [locationSearch, setLocationSearch] = useState("");

  const isOpen = cartOpenFromSearch(locationSearch);

  const syncSearchFromLocation = useCallback(() => {
    setLocationSearch(window.location.search);
  }, []);

  const close = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    params.delete(CART_QUERY);
    const query = params.toString();
    const next = query ? `${pathname}?${query}` : pathname;
    setLocationSearch(query ? `?${query}` : "");
    router.push(next, { scroll: false });
  }, [pathname, router]);

  const openOnCurrentPage = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    params.set(CART_QUERY, CART_QUERY_VALUE);
    const query = params.toString();
    setLocationSearch(`?${query}`);
    router.push(`${pathname}?${query}`, { scroll: false });
  }, [pathname, router]);

  useEffect(() => {
    setMounted(true);
    syncSearchFromLocation();
  }, [syncSearchFromLocation]);

  useEffect(() => {
    syncSearchFromLocation();
  }, [pathname, syncSearchFromLocation]);

  useEffect(() => {
    window.addEventListener("popstate", syncSearchFromLocation);
    return () => window.removeEventListener("popstate", syncSearchFromLocation);
  }, [syncSearchFromLocation]);

  useEffect(() => {
    if (isOpen) {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }
    setVisible(false);
  }, [isOpen]);

  useEffect(() => {
    const root = document.documentElement;
    if (isOpen) {
      root.classList.add("ip-cart-open");
    } else {
      root.classList.remove("ip-cart-open");
    }
    return () => {
      root.classList.remove("ip-cart-open");
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const overlays = document.querySelectorAll(".fixed-overlay");
    overlays.forEach((node) => {
      if (node instanceof HTMLElement) {
        node.classList.add("ip-cart-overlay-suppressed");
      }
    });
    return () => {
      overlays.forEach((node) => {
        node.classList.remove("ip-cart-overlay-suppressed");
      });
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [close, isOpen]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const trigger = target.closest(
        'a.cart-drawer-button, a[aria-controls="CartDrawer"], a[href="/cart"]',
      );
      if (!trigger) return;
      event.preventDefault();
      openOnCurrentPage();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [openOnCurrentPage]);

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
      aria-labelledby="cart-drawer-title"
      aria-modal="true"
      className={`ip-cart-drawer${visible ? " ip-cart-drawer--visible" : ""}`}
      role="dialog"
    >
      <button
        aria-label="Close cart"
        className="ip-cart-drawer__overlay"
        type="button"
        onClick={close}
      />
      <aside className="ip-cart-drawer__panel">
        <CartDrawerContent onClose={close} />
      </aside>
    </div>,
    document.body,
  );
}