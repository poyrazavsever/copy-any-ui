"use client";

import { Menu, Minus, Plus, X } from "lucide-react";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./plant-shop.module.css";
import { FREE_FROM, POST, pounds } from "./plants";

type Line = { id: string; name: string; note: string; price: number; count: number };
type Basket = {
  lines: Line[];
  add: (line: Omit<Line, "count">) => void;
  change: (id: string, by: number) => void;
  clear: () => void;
};

const BasketContext = createContext<Basket | null>(null);

export function BasketProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const basket = useMemo<Basket>(
    () => ({
      lines,
      add: (line) =>
        setLines((all) =>
          all.some((l) => l.id === line.id)
            ? all.map((l) => (l.id === line.id ? { ...l, count: l.count + 1 } : l))
            : [...all, { ...line, count: 1 }],
        ),
      change: (id, by) =>
        setLines((all) =>
          all.map((l) => (l.id === id ? { ...l, count: l.count + by } : l)).filter((l) => l.count),
        ),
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

const links = [
  ["Plants", "#plants"],
  ["Pots", "#pots"],
  ["Plant doctor", "#doctor"],
  ["Visit", "#visit"],
];

export function Header() {
  const { lines, change, clear } = useBasket();
  const [menu, setMenu] = useState(false);
  const [sent, setSent] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const count = lines.reduce((n, l) => n + l.count, 0);
  const goods = lines.reduce((n, l) => n + l.count * l.price, 0);
  const post = goods >= FREE_FROM ? 0 : POST;

  useEffect(() => {
    if (!menu) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [menu]);

  return (
    <header className={s.header}>
      <a className={s.brand} href="#top">
        Flatleaf
      </a>
      <nav id="flatleaf-nav" className={s.nav} data-open={menu} aria-label="Main">
        {links.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setMenu(false)}>
            {label}
          </a>
        ))}
      </nav>
      <button
        type="button"
        className={s.basketButton}
        aria-label={`Basket, ${count} ${count === 1 ? "thing" : "things"}`}
        onClick={() => {
          setSent(false);
          setMenu(false);
          drawer.current?.showModal();
        }}
      >
        Basket
        <span key={count}>{count}</span>
      </button>
      <button
        type="button"
        className={s.menu}
        aria-expanded={menu}
        aria-controls="flatleaf-nav"
        aria-label={menu ? "Close menu" : "Open menu"}
        onClick={() => setMenu(!menu)}
      >
        {menu ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: a click beside the drawer closes it, Escape does it on a keyboard */}
      <dialog
        ref={drawer}
        className={s.drawer}
        aria-label="Basket"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className={s.drawerInner}>
          <div className={s.drawerHead}>
            <h2>Basket</h2>
            <button
              type="button"
              className={s.round}
              aria-label="Close basket"
              onClick={() => drawer.current?.close()}
            >
              <X aria-hidden />
            </button>
          </div>
          {sent ? (
            <p className={s.drawerNote} role="status">
              Thank you. Plants leave on Mondays and Tuesdays, so none of them spends a weekend in a
              van. Yours is watered the evening before.
            </p>
          ) : lines.length ? (
            <>
              <ul className={s.lines}>
                {lines.map((l) => (
                  <li key={l.id}>
                    <div>
                      <h3>{l.name}</h3>
                      <p>{l.note}</p>
                    </div>
                    <b>{pounds(l.price * l.count)}</b>
                    <div className={s.stepper}>
                      <button
                        type="button"
                        aria-label={`One less: ${l.name}`}
                        onClick={() => change(l.id, -1)}
                      >
                        <Minus aria-hidden />
                      </button>
                      <span>{l.count}</span>
                      <button
                        type="button"
                        aria-label={`One more: ${l.name}`}
                        onClick={() => change(l.id, 1)}
                      >
                        <Plus aria-hidden />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <dl className={s.sum} aria-live="polite">
                <div>
                  <dt>Plants and pots</dt>
                  <dd>{pounds(goods)}</dd>
                </div>
                <div>
                  <dt>Delivery{post ? `, free from ${pounds(FREE_FROM)}` : ""}</dt>
                  <dd>{post ? pounds(post) : "Free"}</dd>
                </div>
                <div className={s.total}>
                  <dt>Together</dt>
                  <dd>{pounds(goods + post)}</dd>
                </div>
              </dl>
              <button
                type="button"
                className={s.button}
                onClick={() => {
                  clear();
                  setSent(true);
                }}
              >
                Order for {pounds(goods + post)}
              </button>
            </>
          ) : (
            <p className={s.drawerNote}>Nothing in it yet. The plants are patient.</p>
          )}
        </div>
      </dialog>
    </header>
  );
}
