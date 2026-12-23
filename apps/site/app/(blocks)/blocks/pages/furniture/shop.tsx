"use client";

import { Menu, Minus, Plus, ShoppingCart, X } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from "react";
import { euro } from "./data";
import s from "./furniture.module.css";

type Line = { name: string; note: string; price: number; count: number };
const Cart = createContext<(line: Omit<Line, "count">) => void>(() => {});
export const useAdd = () => useContext(Cart);

const links = [
  ["#catalogue", "Catalogue"],
  ["#evening", "Evening Set"],
  ["#visit", "Showrooms"],
] as const;

/** Header, cart drawer and footer; the sections inside add to the cart through context. */
export function Shop({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [menu, setMenu] = useState(false);
  const [done, setDone] = useState(false);
  const [said, setSaid] = useState("");
  const drawer = useRef<HTMLDialogElement>(null);

  const add = useCallback((line: Omit<Line, "count">) => {
    setDone(false);
    setSaid(`${line.name} is in your cart`);
    setLines((all) => {
      const i = all.findIndex((x) => x.name === line.name && x.note === line.note);
      if (i < 0) return [...all, { ...line, count: 1 }];
      return all.map((x, k) => (k === i ? { ...x, count: x.count + 1 } : x));
    });
  }, []);

  const change = (i: number, by: number) =>
    setLines((all) =>
      all.map((x, k) => (k === i ? { ...x, count: x.count + by } : x)).filter((x) => x.count > 0),
    );
  const count = lines.reduce((n, x) => n + x.count, 0);
  const total = lines.reduce((n, x) => n + x.count * x.price, 0);

  return (
    <Cart.Provider value={add}>
      <header className={s.header}>
        <div className={s.bar}>
          <a href="#top" className={s.mark} aria-label="Plump, back to top">
            p
          </a>
          <nav
            id="plump-menu"
            className={s.nav}
            data-open={menu || undefined}
            aria-label="Main"
            onKeyDown={(e) => e.key === "Escape" && setMenu(false)}
          >
            {links.map(([href, label]) => (
              <a key={href} href={href} onClick={() => setMenu(false)}>
                {label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            className={`${s.square} ${s.burger}`}
            aria-expanded={menu}
            aria-controls="plump-menu"
            aria-label="Menu"
            onClick={() => setMenu((v) => !v)}
          >
            {menu ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
          <button
            type="button"
            className={s.square}
            aria-label={`Cart, ${count} ${count === 1 ? "piece" : "pieces"}`}
            onClick={() => drawer.current?.showModal()}
          >
            <ShoppingCart aria-hidden />
            {count > 0 && (
              <span key={count} className={s.badge}>
                {count}
              </span>
            )}
          </button>
        </div>
      </header>

      {children}

      <footer className={s.footer}>
        <div className={s.wrap}>
          <p className={s.footBig}>Take a seat.</p>
          <div className={s.footRow}>
            <p>
              Plump Móveis
              <br />
              Rua do Almada 214, Porto
            </p>
            <p>
              hello@plump.example
              <br />
              +351 555 010 214
            </p>
            <nav aria-label="Footer">
              {links.map(([href, label]) => (
                <a key={href} href={href}>
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </footer>

      <p className={s.sr} aria-live="polite">
        {said}
      </p>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a modal dialog */}
      <dialog
        ref={drawer}
        className={s.drawer}
        aria-labelledby="cart-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className={s.drawerIn}>
          <div className={s.drawerTop}>
            <h2 id="cart-title">Your cart</h2>
            <button
              type="button"
              className={s.square}
              aria-label="Close cart"
              onClick={() => drawer.current?.close()}
            >
              <X aria-hidden />
            </button>
          </div>
          {done ? (
            <p className={s.empty}>
              Thank you. We will call you tomorrow to agree on a delivery morning.
            </p>
          ) : lines.length === 0 ? (
            <p className={s.empty}>Nothing here yet. Try the round one.</p>
          ) : (
            <>
              <ul className={s.lines}>
                {lines.map((x, i) => (
                  <li key={x.name + x.note}>
                    <div>
                      <strong>{x.name}</strong>
                      <span>{x.note}</span>
                    </div>
                    <span className={s.stepper}>
                      <button
                        type="button"
                        aria-label={`One ${x.name} less`}
                        onClick={() => change(i, -1)}
                      >
                        <Minus aria-hidden />
                      </button>
                      <output>{x.count}</output>
                      <button
                        type="button"
                        aria-label={`One ${x.name} more`}
                        onClick={() => change(i, 1)}
                      >
                        <Plus aria-hidden />
                      </button>
                    </span>
                    <span className={s.lineSum}>{euro(x.price * x.count)}</span>
                  </li>
                ))}
              </ul>
              <div className={s.sum}>
                <span>Total, delivery included</span>
                <strong>{euro(total)}</strong>
              </div>
              <button
                type="button"
                className={s.pill}
                onClick={() => {
                  setLines([]);
                  setDone(true);
                }}
              >
                Place the order
              </button>
            </>
          )}
        </div>
      </dialog>
    </Cart.Provider>
  );
}
