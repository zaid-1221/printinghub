"use client";

import { useLayoutEffect } from "react";

export const STOREFRONT_INDEX_BODY_CLASS =
  "index-template blocks-corner--slightly";

type StorefrontBodyClassProps = {
  className?: string;
};

export function StorefrontBodyClass({
  className = STOREFRONT_INDEX_BODY_CLASS,
}: StorefrontBodyClassProps) {
  useLayoutEffect(() => {
    const prev = document.body.className;
    document.body.className = className;
    return () => {
      document.body.className = prev;
    };
  }, [className]);

  return null;
}