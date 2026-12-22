"use client";

import { type ReactNode, useEffect, useState } from "react";
import s from "./keycap.module.css";

/** A glossy CSS keycap. Click it, or hold the real Ctrl key, and it goes down. */
export function Keycap({ mark }: { mark: ReactNode }) {
  const [down, setDown] = useState(false);

  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === "Control" && setDown(true);
    const off = (e: KeyboardEvent) => e.key === "Control" && setDown(false);
    const reset = () => setDown(false);
    window.addEventListener("keydown", on);
    window.addEventListener("keyup", off);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("blur", reset);
      window.removeEventListener("keydown", on);
      window.removeEventListener("keyup", off);
    };
  }, []);

  return (
    <div className={s.keyWrap}>
      <div className={s.keyBob}>
        <button
          type="button"
          aria-label="Ctrl key"
          aria-pressed={down}
          className={s.key}
          data-down={down || undefined}
          onPointerDown={() => setDown(true)}
          onPointerUp={() => setDown(false)}
          onPointerLeave={() => setDown(false)}
        >
          <span className={s.keyShadow} aria-hidden="true" />
          <span className={s.keyBase} aria-hidden="true" />
          <span className={s.keyTop} aria-hidden="true">
            <span className={s.keyLabel}>Ctrl</span>
            <span className={s.keyGlyph}>⌃</span>
            {mark}
          </span>
        </button>
      </div>
    </div>
  );
}
