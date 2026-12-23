"use client";

import { Menu, ShoppingCart, X } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from "react";
import s from "./skincare.module.css";

export type Item = { name: string; what: string; price: number };
const Add = createContext<(item: Item) => void>(() => {});
export const useAdd = () => useContext(Add);

const links = [
  ["#cream", "Night cream"],
  ["#leaf", "Olive leaf"],
  ["#refill", "Refills"],
  ["#routine", "Routine"],
] as const;

/** Glass header with the bag, and the footer. */
export function Bag({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<(Item & { key: number })[]>([]);
  const [menu, setMenu] = useState(false);
  const [done, setDone] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const keys = useRef(0);

  const add = useCallback((item: Item) => {
    setDone(false);
    setItems((all) => [...all, { ...item, key: ++keys.current }]);
    dialog.current?.showModal();
  }, []);
  const total = items.reduce((n, x) => n + x.price, 0);

  return (
    <Add.Provider value={add}>
      <header className={s.header}>
        <div className={s.glass}>
          <a href="#top" className={s.mark} aria-label="Largo, back to top">
            l
          </a>
          <nav
            id="largo-menu"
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
            className={`${s.icon} ${s.burger}`}
            aria-expanded={menu}
            aria-controls="largo-menu"
            aria-label="Menu"
            onClick={() => setMenu((v) => !v)}
          >
            {menu ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
          <button
            type="button"
            className={s.icon}
            aria-label={`Bag, ${items.length} ${items.length === 1 ? "item" : "items"}`}
            onClick={() => dialog.current?.showModal()}
          >
            <ShoppingCart aria-hidden />
            {items.length > 0 && <span className={s.count}>{items.length}</span>}
          </button>
        </div>
      </header>

      {children}

      <footer className={s.footer}>
        <div className={`${s.wrap} ${s.footRow}`}>
          <p>
            Largo Laboratorio
            <br />
            Via San Michele 18, Trieste
          </p>
          <p>
            Shop open Wednesday to Saturday
            <br />
            10:00 to 13:00, 16:00 to 19:30
          </p>
          <nav aria-label="Footer">
            {links.map(([href, label]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
            <a href="mailto:ciao@largo.example">ciao@largo.example</a>
          </nav>
        </div>
        <p className={s.night} aria-hidden="true">
          goodnight
        </p>
      </footer>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a modal dialog */}
      <dialog
        ref={dialog}
        className={s.bag}
        aria-labelledby="bag-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className={s.bagIn}>
          <div className={s.bagTop}>
            <h2 id="bag-title">Your bag</h2>
            <button
              type="button"
              className={s.icon}
              aria-label="Close bag"
              onClick={() => dialog.current?.close()}
            >
              <X aria-hidden />
            </button>
          </div>
          {done ? (
            <p>
              Thank you. We pack on Tuesdays and Fridays, so it leaves Trieste within three days.
            </p>
          ) : items.length === 0 ? (
            <p>Empty for now. No hurry.</p>
          ) : (
            <>
              <ul>
                {items.map((x) => (
                  <li key={x.key}>
                    <span>
                      <strong>{x.name}</strong>
                      {x.what}
                    </span>
                    <span>€{x.price}</span>
                    <button
                      type="button"
                      className={s.icon}
                      aria-label={`Remove ${x.name}`}
                      onClick={() => setItems((all) => all.filter((y) => y.key !== x.key))}
                    >
                      <X aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className={s.pill}
                onClick={() => {
                  setItems([]);
                  setDone(true);
                }}
              >
                Order for €{total}
              </button>
            </>
          )}
        </div>
      </dialog>
    </Add.Provider>
  );
}
