"use client";

import { Minus, Plus, X } from "lucide-react";
import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./backpack-shop.module.css";
import { CLOTHS, type ClothId, DELIVERY, FREE_FROM, pounds, type SizeId } from "./data";

export type Line = { id: string; name: string; detail: string; price: number; qty: number };

type Shop = {
  cloth: ClothId;
  setCloth: (c: ClothId) => void;
  size: SizeId;
  setSize: (c: SizeId) => void;
  lines: Line[];
  add: (line: Line) => void;
  change: (id: string, by: number) => void;
  clear: () => void;
};

const Context = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(Context);
  if (!shop) throw new Error("useShop needs ShopProvider");
  return shop;
}

/** Holds the chosen cloth, the size and the basket, and colours the whole page. */
export function ShopProvider({ style, children }: { style: CSSProperties; children: ReactNode }) {
  const [cloth, setCloth] = useState<ClothId>("ochre");
  const [size, setSize] = useState<SizeId>("M");
  const [lines, setLines] = useState<Line[]>([]);

  const shop = useMemo<Shop>(
    () => ({
      cloth,
      setCloth,
      size,
      setSize,
      lines,
      add: (line) =>
        setLines((all) =>
          all.some((l) => l.id === line.id)
            ? all.map((l) => (l.id === line.id ? { ...l, qty: l.qty + line.qty } : l))
            : [...all, line],
        ),
      change: (id, by) =>
        setLines((all) =>
          all.map((l) => (l.id === id ? { ...l, qty: l.qty + by } : l)).filter((l) => l.qty > 0),
        ),
      clear: () => setLines([]),
    }),
    [cloth, size, lines],
  );

  return (
    <Context value={shop}>
      <div className={s.root} style={style} data-cloth={cloth} id="top">
        {children}
      </div>
    </Context>
  );
}

export function ClothPicker({ name }: { name: string }) {
  const { cloth, setCloth } = useShop();
  return (
    <fieldset className={s.cloths}>
      <legend>Colour</legend>
      {CLOTHS.map((c) => (
        <label key={c.id}>
          <input
            type="radio"
            name={name}
            value={c.id}
            checked={cloth === c.id}
            onChange={() => setCloth(c.id)}
          />
          <span>
            <i data-swatch={c.id} />
            {c.name}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function Header() {
  const { lines, change, clear } = useShop();
  const dialog = useRef<HTMLDialogElement>(null);
  const [sent, setSent] = useState(false);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const goods = lines.reduce((n, l) => n + l.qty * l.price, 0);
  const post = goods >= FREE_FROM ? 0 : DELIVERY;

  return (
    <header className={s.header}>
      <a className={s.brand} href="#top">
        Bramlow
      </a>
      <nav aria-label="Page">
        <a href="#fits">What fits</a>
        <a href="#size">Size</a>
        <a href="#parts">Parts</a>
        <a href="#years">Two years later</a>
      </nav>
      <button
        type="button"
        className={s.basketButton}
        onClick={() => {
          setSent(false);
          dialog.current?.showModal();
        }}
      >
        Basket
        <span aria-hidden="true">{count}</span>
        <span className={s.srOnly}>, {count === 1 ? "1 thing" : `${count} things`}</span>
      </button>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes a dialog by itself */}
      <dialog
        ref={dialog}
        className={s.basket}
        aria-labelledby="basket-title"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <div className={s.basketInner}>
          <div className={s.basketHead}>
            <h2 id="basket-title">{sent ? "Thank you" : "Basket"}</h2>
            <button
              type="button"
              className={s.round}
              aria-label="Close basket"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          {sent ? (
            <p role="status">
              Your order is in. This is a demo shop, so nothing was charged and nothing will arrive.
            </p>
          ) : lines.length === 0 ? (
            <p>Nothing in here yet.</p>
          ) : (
            <>
              <ul>
                {lines.map((l) => (
                  <li key={l.id}>
                    <div>
                      <strong>{l.name}</strong>
                      <p>{l.detail}</p>
                    </div>
                    <b>{pounds(l.price * l.qty)}</b>
                    <div className={s.stepper}>
                      <button
                        type="button"
                        aria-label={`One ${l.name} less`}
                        onClick={() => change(l.id, -1)}
                      >
                        <Minus size={16} aria-hidden="true" />
                      </button>
                      <output>{l.qty}</output>
                      <button
                        type="button"
                        aria-label={`One ${l.name} more`}
                        onClick={() => change(l.id, 1)}
                      >
                        <Plus size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <dl>
                <div>
                  <dt>Delivery</dt>
                  <dd>{post ? pounds(post) : "Free"}</dd>
                </div>
                <div>
                  <dt>Total</dt>
                  <dd>{pounds(goods + post)}</dd>
                </div>
              </dl>
              <button
                type="button"
                className={s.button}
                onClick={() => {
                  setSent(true);
                  clear();
                  dialog.current?.querySelector("button")?.focus();
                }}
              >
                Place the order
              </button>
            </>
          )}
        </div>
      </dialog>
    </header>
  );
}
