"use client";

import { Minus, Plus, ShoppingBasket, X } from "lucide-react";
import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./butcher-halal.module.css";
import { DELIVERY, pounds } from "./data";

export type Line = { id: string; name: string; note: string; pence: number };
type Basket = (Line & { count: number })[];

type Shop = {
  basket: Basket;
  total: number;
  add: (line: Line) => void;
  change: (id: string, by: number) => void;
  clear: () => void;
  open: () => void;
  /** Pixels in one real centimetre on this screen. */
  cm: number;
  setCm: (cm: number) => void;
};

const ShopContext = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop needs a ShopProvider around it");
  return shop;
}

export function ShopProvider({ theme, children }: { theme: CSSProperties; children: ReactNode }) {
  const [basket, setBasket] = useState<Basket>([]);
  const [said, setSaid] = useState("");
  const [cm, setCm] = useState(37.8);
  const dialog = useRef<HTMLDialogElement>(null);

  /* A phone packs about 60 of its pixels in a centimetre, a desktop screen about 38. */
  useEffect(() => {
    if (window.matchMedia("(max-width: 599px)").matches) setCm(60);
  }, []);

  const add = useCallback((line: Line) => {
    setBasket((now) =>
      now.some((item) => item.id === line.id)
        ? now.map((item) => (item.id === line.id ? { ...item, count: item.count + 1 } : item))
        : [...now, { ...line, count: 1 }],
    );
    setSaid(`${line.name} added to the basket`);
  }, []);
  const change = useCallback((id: string, by: number) => {
    setBasket((now) =>
      now
        .map((item) => (item.id === id ? { ...item, count: item.count + by } : item))
        .filter((item) => item.count > 0),
    );
  }, []);
  const clear = useCallback(() => setBasket([]), []);
  const open = useCallback(() => dialog.current?.showModal(), []);

  const total = basket.reduce((sum, item) => sum + item.pence * item.count, 0);
  const shop = useMemo(
    () => ({ basket, total, add, change, clear, open, cm, setCm }),
    [basket, total, add, change, clear, open, cm],
  );

  return (
    <ShopContext.Provider value={shop}>
      <div className={s.root} style={{ ...theme, "--cm": `${cm}px` } as CSSProperties} id="top">
        {children}
        <p className={s.hidden} aria-live="polite">
          {said}
        </p>
        <dialog
          ref={dialog}
          className={s.drawer}
          aria-labelledby="basket-title"
          onClick={(event) => {
            if (event.target === dialog.current) dialog.current?.close();
          }}
          onKeyDown={() => undefined}
        >
          <Drawer close={() => dialog.current?.close()} />
        </dialog>
      </div>
    </ShopContext.Provider>
  );
}

export function BasketButton() {
  const { basket, total, open } = useShop();
  const count = basket.reduce((sum, item) => sum + item.count, 0);
  return (
    <button type="button" className={s.basketButton} onClick={open}>
      <ShoppingBasket size={20} aria-hidden="true" />
      <span className={s.basketWord}>Basket</span>
      <b>{pounds(total)}</b>
      <span className={s.hidden}>{count} in the basket</span>
    </button>
  );
}

export function Stepper({
  label,
  value,
  less,
  more,
  min = 0,
  max = 99,
}: {
  label: string;
  value: number;
  less: () => void;
  more: () => void;
  min?: number;
  max?: number;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid out as this row
    <div className={s.stepper} role="group" aria-label={label}>
      <button
        type="button"
        onClick={less}
        disabled={value <= min}
        aria-label={`${label}: one less`}
      >
        <Minus size={18} aria-hidden="true" />
      </button>
      <output>{value}</output>
      <button
        type="button"
        onClick={more}
        disabled={value >= max}
        aria-label={`${label}: one more`}
      >
        <Plus size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

function Drawer({ close }: { close: () => void }) {
  const { basket, total, change, clear } = useShop();
  const [way, setWay] = useState<"collect" | "deliver">("collect");
  const [done, setDone] = useState<string | null>(null);
  const fee = way === "deliver" && total < DELIVERY.freeFrom ? DELIVERY.fee : 0;
  const empty = basket.length === 0;

  return (
    <div className={s.drawerIn}>
      <div className={s.drawerHead}>
        <h2 id="basket-title">Your basket</h2>
        <button type="button" onClick={close} aria-label="Close the basket">
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      {empty ? (
        <p className={s.drawerNote} role="status">
          {done ?? "Nothing in it yet. Pick a dish and we will cut the meat for it."}
        </p>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const name = String(new FormData(event.currentTarget).get("name")).trim();
            setDone(
              way === "collect"
                ? `Thank you, ${name}. Your order is noted. We call when it is cut and packed.`
                : `Thank you, ${name}. Your order is noted. We call to agree the day and the address.`,
            );
            clear();
          }}
        >
          <ul className={s.lines}>
            {basket.map((item) => (
              <li key={item.id}>
                <div>
                  <b>{item.name}</b>
                  <span>{item.note}</span>
                </div>
                <b className={s.sum}>{pounds(item.pence * item.count)}</b>
                <Stepper
                  label={item.name}
                  value={item.count}
                  less={() => change(item.id, -1)}
                  more={() => change(item.id, 1)}
                />
              </li>
            ))}
          </ul>
          <fieldset className={s.choice}>
            <legend className={s.hidden}>How you get it</legend>
            <label>
              <input
                type="radio"
                name="way"
                checked={way === "collect"}
                onChange={() => setWay("collect")}
              />
              <span>Collect, free</span>
            </label>
            <label>
              <input
                type="radio"
                name="way"
                checked={way === "deliver"}
                onChange={() => setWay("deliver")}
              />
              <span>
                Deliver{total < DELIVERY.freeFrom ? `, ${pounds(DELIVERY.fee)}` : ", free"}
              </span>
            </label>
          </fieldset>
          <div className={s.two}>
            <label className={s.field}>
              Name
              <input name="name" required autoComplete="name" />
            </label>
            <label className={s.field}>
              Phone
              <input name="phone" type="tel" required autoComplete="tel" />
            </label>
          </div>
          <p className={s.total}>
            <span>Total</span>
            <b>{pounds(total + fee)}</b>
          </p>
          <button type="submit" className={s.solid}>
            Send the order
          </button>
          <p className={s.small}>You pay when you get it. Weights can differ by a few grams.</p>
        </form>
      )}
    </div>
  );
}
