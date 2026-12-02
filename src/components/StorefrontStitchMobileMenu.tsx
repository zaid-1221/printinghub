"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  MOBILE_NAV_FLAT,
  MOBILE_NAV_GROUPS,
} from "@/lib/mobile-nav-menu";

const EXPANDED_CLASS = "ip-mobile-nav-group--open";

export function StorefrontStitchMobileMenu() {
  const [open, setOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const panelRef = useRef<HTMLElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setExpandedGroup(null);
  }, []);

  const toggleGroup = (label: string) => {
    setExpandedGroup((current) => (current === label ? null : label));
  };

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
    if (!open) {
      setExpandedGroup(null);
      return;
    }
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
      <div className="site-header-mobile-menu__panel site-header-mobile-menu__panel--accordion">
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
          {MOBILE_NAV_GROUPS.map((group) => {
            const isExpanded = expandedGroup === group.label;
            return (
              <li key={group.label} className="site-header-mobile-menu__group">
                <button
                  type="button"
                  className={`site-header-mobile-menu__group-toggle${isExpanded ? ` ${EXPANDED_CLASS}` : ""}`}
                  aria-expanded={isExpanded}
                  onClick={() => toggleGroup(group.label)}
                >
                  <span>{group.label}</span>
                  <span
                    className="material-symbols-outlined site-header-mobile-menu__chevron"
                    aria-hidden
                  >
                    chevron_right
                  </span>
                </button>
                <MotionPanel open={isExpanded}>
                  <ul className="site-header-mobile-menu__sublist">
                    {group.children.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="site-header-mobile-menu__sublink"
                          onClick={close}
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link
                        href={group.hubHref}
                        className="site-header-mobile-menu__hub"
                        onClick={close}
                      >
                        View all
                      </Link>
                    </li>
                  </ul>
                </MotionPanel>
              </li>
            );
          })}
          {MOBILE_NAV_FLAT.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="site-header-mobile-menu__flat"
                onClick={close}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <form
          action="/search"
          method="get"
          role="search"
          className="site-header-mobile-menu__search sm:hidden"
        >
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

function MotionPanel({
  open,
  children,
}: {
  open: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`site-header-mobile-menu__subpanel${open ? ` ${EXPANDED_CLASS}` : ""}`}
      aria-hidden={open ? "false" : "true"}
    >
      <div className="site-header-mobile-menu__subpanel-inner">{children}</div>
    </div>
  );
}