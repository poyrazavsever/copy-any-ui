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
import { FREE_POST_FROM, POST, pounds } from "./goods";
import s from "./stationer.module.css";

type Line = { id: string; name: string; note: string; price: number; src: string; count: number };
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
  ["Notebooks", "#notebooks"],
  ["How it is made", "#making"],
  ["Make yours", "#yours"],
  ["Workshops", "#workshops"],
  ["Visit", "#visit"],
];

export function Header() {
  const { lines, change, clear } = useBasket();
  const [menu, setMenu] = useState(false);
  const [sent, setSent] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const count = lines.reduce((n, l) => n + l.count, 0);
  const goods = lines.reduce((n, l) => n + l.count * l.price, 0);
  const post = goods >= FREE_POST_FROM ? 0 : POST;

  useEffect(() => {
    if (!menu) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [menu]);

  return (
    <header className={s.header}>
      <a className={s.brand} href="#top">
        Slow Tray
      </a>
      <nav id="stationer-nav" className={s.nav} data-open={menu} aria-label="Main">
        {links.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setMenu(false)}>
            {label}
          </a>
        ))}
      </nav>
      <button
        type="button"
        className={s.basketButton}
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
        className={s.menuButton}
        aria-expanded={menu}
        aria-controls="stationer-nav"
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
              Thank you. We wrap on Tuesdays and Fridays, so it leaves the shop with the next post.
            </p>
          ) : lines.length ? (
            <>
              <ul className={s.lines}>
                {lines.map((l) => (
                  <li key={l.id}>
                    {/* biome-ignore lint/performance/noImgElement: a plain local picture or one made in the tray */}
                    <img src={l.src} alt="" width={60} height={84} />
                    <div>
                      <h3>{l.name}</h3>
                      <p>{l.note}</p>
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
                    </div>
                    <b>{pounds(l.price * l.count)}</b>
                  </li>
                ))}
              </ul>
              <dl className={s.sum} aria-live="polite">
                <div>
                  <dt>Goods</dt>
                  <dd>{pounds(goods)}</dd>
                </div>
                <div>
                  <dt>Post{post ? `, free from ${pounds(FREE_POST_FROM)}` : ""}</dt>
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
            <p className={s.drawerNote}>Nothing in it yet. The tray is still wet, though.</p>
          )}
        </div>
      </dialog>
    </header>
  );
}
