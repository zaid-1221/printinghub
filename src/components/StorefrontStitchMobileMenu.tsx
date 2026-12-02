"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

const MOBILE_LINKS = [
  { href: "/collections/business-corporate", label: "Business Corporate" },
  { href: "/collections/premium-wedding-cards", label: "Wedding" },
  { href: "/collections/corrugated-box", label: "Packaging Solutions" },
  { href: "/about", label: "About Us" },
  { href: "/quote", label: "Book an Appointment" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact-us", label: "Contact Us" },
] as const;

export function StorefrontStitchMobileMenu() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLElement>(null);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    const button = document.getElementById("site-header-menu-button");
    if (!button) return;

    const onClick = () => {
      setOpen((value) => !value);
    };

    button.addEventListener("click", onClick);
    return () => button.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const button = document.getElementById("site-header-menu-button");
    if (button) {
      button.setAttribute("aria-expanded", open ? "true" : "false");
    }
    document.documentElement.classList.toggle("ip-mobile-nav-open", open);
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.documentElement.classList.remove("ip-mobile-nav-open");
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [close, open]);

  return (
    <nav
      ref={panelRef}
      id="site-header-mobile-menu"
      aria-hidden={open ? "false" : "true"}
      className={`site-header-mobile-menu${open ? " site-header-mobile-menu--open" : ""}`}
    >
      <button
        type="button"
        className="site-header-mobile-menu__backdrop"
        aria-label="Close menu"
        onClick={close}
        tabIndex={open ? 0 : -1}
      />
      <div className="site-header-mobile-menu__panel">
        <div className="site-header-mobile-menu__head">
          <span className="text-label-md font-semibold text-on-surface">Menu</span>
          <button
            type="button"
            className="site-header-mobile-menu__close"
            aria-label="Close menu"
            onClick={close}
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>
        <ul className="site-header-mobile-menu__links">
          {MOBILE_LINKS.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="site-header-mobile-menu__link" onClick={close}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <form action="/search" method="get" role="search" className="site-header-mobile-menu__search sm:hidden">
          <input
            className="site-header__search w-full h-11 pl-4 pr-12 rounded-full bg-surface-subtle text-body-md"
            name="q"
            placeholder="Search…"
            type="search"
            autoComplete="off"
          />
        </form>
      </div>
    </nav>
  );
}