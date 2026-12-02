"use client";

import { useEffect, useState } from "react";

const DEFAULT_YEAR = "2025";

/** Year reads happen in useEffect so prerender stays stable (Next.js Cache Components). */
export function CopyrightYear() {
  const [year, setYear] = useState(DEFAULT_YEAR);

  useEffect(() => {
    setYear(String(new Date().getFullYear()));
  }, []);

  return <>{year}</>;
}