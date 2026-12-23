"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./bakery.module.css";
import { useBox } from "./box-context";

export function Nav() {
  const [open, setOpen] = useState(false);
  const { items } = useBox();

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);

  return (
    <>
      <nav id="bakery-nav" className={s.nav} data-open={open} aria-label="Main">
        {/* biome-ignore lint/a11y/useValidAnchor: a real link that also closes the menu */}
        <a href="#menu" onClick={() => setOpen(false)}>
          Menu
        </a>
        {/* biome-ignore lint/a11y/useValidAnchor: a real link that also closes the menu */}
        <a href="#baking" onClick={() => setOpen(false)}>
          Baking
        </a>
        {/* biome-ignore lint/a11y/useValidAnchor: a real link that also closes the menu */}
        <a href="#collect" onClick={() => setOpen(false)}>
          Collect
        </a>
      </nav>
      <a
        className={s.boxLink}
        href="#collect"
        aria-label={`Your box, ${items.length} ${items.length === 1 ? "item" : "items"}`}
      >
        Box <span key={items.length}>{items.length}</span>
      </a>
      <button
        type="button"
        className={s.menuButton}
        aria-expanded={open}
        aria-controls="bakery-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>
    </>
  );
}
