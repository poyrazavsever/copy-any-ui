"use client";

import { type ReactNode, useEffect, useState } from "react";

/**
 * Lab anti-pattern: the common way entrance libraries are used. The server renders the
 * content hidden (the animation's starting state), and it only appears once JavaScript
 * has loaded and hydrated. Kept to measure what that costs.
 */
export function HydrationGate({ children, order = 0 }: { children: ReactNode; order?: number }) {
  const [shown, setShown] = useState(false);
  useEffect(() => setShown(true), []);
  return (
    <div
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : "translateY(24px)",
        transition: `opacity 600ms ease-out ${order * 100}ms, transform 600ms ease-out ${order * 100}ms`,
      }}
    >
      {children}
    </div>
  );
}
