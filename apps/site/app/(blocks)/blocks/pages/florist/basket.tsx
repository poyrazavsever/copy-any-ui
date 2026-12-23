"use client";

import { Menu, X } from "lucide-react";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./florist.module.css";
import { euros } from "./stems";

type Line = { key: number; name: string; price: number };
type Basket = {
  lines: Line[];
  add: (name: string, price: number) => void;
  clear: () => void;
  remove: (key: number) => void;
};

const BasketContext = createContext<Basket | null>(null);

export function BasketProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const basket = useMemo<Basket>(
    () => ({
      lines,
      add: (name, price) => setLines((l) => [...l, { key: (l.at(-1)?.key ?? 0) + 1, name, price }]),
      remove: (key) => setLines((l) => l.filter((x) => x.key !== key)),
      clear: () => setLines([]),
    }),
    [lines],
  );
  return <BasketContext value={basket}>{children}</BasketContext>;
}

export function useBasket() {
  const basket = useContext(BasketContext);
  if (!basket) throw new Error("useBasket needs a BasketProvider");
  return basket;
}

/** Links, the basket and the phone menu. */
export function Nav() {
  const { lines, remove, clear } = useBasket();
  const [open, setOpen] = useState<"menu" | "basket" | null>(null);
  const [sent, setSent] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const total = lines.reduce((n, l) => n + l.price, 0);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const out = (e: PointerEvent) => !bar.current?.contains(e.target as Node) && setOpen(null);
    addEventListener("keydown", key);
    addEventListener("pointerdown", out);
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("pointerdown", out);
    };
  }, [open]);

  return (
    <div className={s.bar} ref={bar}>
      <nav id="florist-nav" className={s.nav} data-open={open === "menu"} aria-label="Main">
        {[
          ["Market bunches", "#market"],
          ["Pick your stems", "#pick"],
          ["Weekly", "#weekly"],
          ["Weddings", "#weddings"],
        ].map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(null)}>
            {label}
          </a>
        ))}
      </nav>
      <button
        type="button"
        className={s.basketButton}
        aria-expanded={open === "basket"}
        aria-controls="florist-basket"
        onClick={() => {
          setOpen(open === "basket" ? null : "basket");
          setSent(false);
        }}
      >
        Basket <span key={lines.length}>{lines.length}</span>
      </button>
      <button
        type="button"
        className={s.menuButton}
        aria-expanded={open === "menu"}
        aria-controls="florist-nav"
        aria-label={open === "menu" ? "Close menu" : "Open menu"}
        onClick={() => setOpen(open === "menu" ? null : "menu")}
      >
        {open === "menu" ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>

      <section
        id="florist-basket"
        className={s.basket}
        data-open={open === "basket"}
        aria-label="Basket"
      >
        {sent ? (
          <p role="status">Thank you. It is ready by noon tomorrow at 8 Paul’s Lane.</p>
        ) : lines.length ? (
          <>
            <ul>
              {lines.map((l) => (
                <li key={l.key}>
                  <span>{l.name}</span>
                  <span>{euros(l.price)}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${l.name}`}
                    onClick={() => remove(l.key)}
                  >
                    <X aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className={s.button}
              onClick={() => {
                clear();
                setSent(true);
              }}
            >
              Order for {euros(total)}
            </button>
          </>
        ) : (
          <p>Nothing in it yet. The tulips are good this week.</p>
        )}
      </section>
    </div>
  );
}
