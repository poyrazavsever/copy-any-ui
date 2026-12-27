"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./bookshop.module.css";

const links = [
  ["Choose for me", "#choice"],
  ["Evenings", "#evenings"],
  ["Order a book", "#order"],
  ["Second-hand", "#second-hand"],
  ["Children", "#children"],
  ["Hours", "#hours"],
];

export function Top() {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (!menu) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [menu]);
  return (
    <header className={s.top}>
      <a href="#top" className={s.brand}>
        Tall Order
      </a>
      <button
        type="button"
        className={s.menu}
        aria-expanded={menu}
        aria-controls="tall-order-nav"
        aria-label={menu ? "Close menu" : "Open menu"}
        onClick={() => setMenu(!menu)}
      >
        {menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      <nav id="tall-order-nav" aria-label="Main" data-open={menu}>
        {links.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setMenu(false)}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
