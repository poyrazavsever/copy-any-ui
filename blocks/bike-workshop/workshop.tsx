"use client";

import { Menu, X } from "lucide-react";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import s from "./bike-workshop.module.css";
import type { Line } from "./shop";

type Ticket = { title: string; lines: Line[] };
type Shop = {
  /** What the fault finder hands over to the booking form. */
  ticket: Ticket | null;
  setTicket: (t: Ticket | null) => void;
  /** How far the wheel in the stand is out, in millimetres. The name at the bottom of the page follows it. */
  runout: number;
  setRunout: (mm: number) => void;
};

const Shared = createContext<Shop | null>(null);

export function WorkshopProvider({
  children,
  runout: start,
}: {
  children: ReactNode;
  runout: number;
}) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [runout, setRunout] = useState(start);
  const value = useMemo(() => ({ ticket, setTicket, runout, setRunout }), [ticket, runout]);
  return <Shared.Provider value={value}>{children}</Shared.Provider>;
}

export function useShop() {
  const shop = useContext(Shared);
  if (!shop) throw new Error("useShop needs a WorkshopProvider");
  return shop;
}

const links = [
  ["Prices", "#prices"],
  ["What is it doing?", "#fault"],
  ["True a wheel", "#true"],
  ["Gears", "#gears"],
  ["Evenings", "#evenings"],
  ["Hours", "#hours"],
];

export function Header() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);
  return (
    <header className={s.header}>
      <a className={s.brand} href="#top">
        Runout
      </a>
      <nav aria-label="Page" data-open={open || undefined} id="page-links">
        {links.map(([name, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {name}
          </a>
        ))}
      </nav>
      <a className={s.headBook} href="#book">
        Book
      </a>
      <button
        type="button"
        className={s.menu}
        aria-expanded={open}
        aria-controls="page-links"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
    </header>
  );
}

const letters = [
  { id: "r", at: "R", x: 0.4 },
  { id: "u", at: "u", x: -0.8 },
  { id: "n", at: "n", x: 1 },
  { id: "o", at: "o", x: -0.5 },
  { id: "u2", at: "u", x: 0.7 },
  { id: "t", at: "t", x: -1 },
];

/** The name leans as far as the wheel you left in the stand, and stands straight once that is true. */
export function Wordmark() {
  const { runout } = useShop();
  const off = runout <= 0.2 ? 0 : Math.min(1.5, runout);
  return (
    <p className={s.wordmark} aria-hidden="true">
      {letters.map((l) => (
        <span
          key={l.id}
          style={{ transform: `translateY(${l.x * off * 0.075}em) rotate(${l.x * off * 4}deg)` }}
        >
          {l.at}
        </span>
      ))}
    </p>
  );
}
