// components/ScrollProgress.tsx
"use client";

import { useWindowScroll } from "@uidotdev/usehooks";
import { JSX } from "react";

export default function ScrollProgress(): JSX.Element {
  const [{ y }] = useWindowScroll();

  const pct: number =
    y === null || typeof window === "undefined"
      ? 0
      : Math.min(
          100,
          Math.max(
            0,
            (y /
              (document.documentElement.scrollHeight - window.innerHeight ||
                1)) *
              100,
          ),
        );

  return (
    <div
      className="sticky top-0 left-0 z-50 h-1 bg-primary ease-in duration-100 transition-all"
      style={{ width: `${pct}%` }}
      aria-hidden="true"
    />
  );
}
