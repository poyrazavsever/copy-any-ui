"use client";

import { Minus, Plus, ShoppingBasket, X } from "lucide-react";
import {
  createContext,
  type FormEvent,
  type ReactNode,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { type AnimalId, animalOf, type Item, pick, pounds, VAN, VAN_FREE } from "./data";
import s from "./pet-shop.module.css";

export type Line = { key: string; name: string; owner: string; price: number; count: number };

type Shop = {
  animal: AnimalId;
  variant: number;
  lines: Line[];
  count: number;
  total: number;
  choose: (animal: AnimalId) => void;
  setVariant: (variant: number) => void;
  has: (item: Item) => boolean;
  toggle: (item: Item) => void;
  addAll: (items: readonly Item[]) => void;
  change: (key: string, by: number) => void;
  empty: () => void;
  openBasket: () => void;
};

const Context = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(Context);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [animal, setAnimal] = useState<AnimalId>("rabbit");
  const [variant, setVariant] = useState(0);
  const [lines, setLines] = useState<Line[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);

  const shop = useMemo<Shop>(() => {
    const keyOf = (item: Item) => `${animal}-${item.id}-${pick(item.name, variant)}`;
    const lineOf = (item: Item): Line => ({
      key: keyOf(item),
      name: pick(item.name, variant),
      owner: animalOf(animal).name,
      price: pick(item.price, variant),
      count: 1,
    });
    return {
      animal,
      variant,
      lines,
      count: lines.reduce((sum, line) => sum + line.count, 0),
      total: lines.reduce((sum, line) => sum + line.count * line.price, 0),
      choose: (next) => {
        setAnimal(next);
        setVariant(0);
      },
      setVariant,
      has: (item) => lines.some((line) => line.key === keyOf(item)),
      toggle: (item) =>
        setLines((now) =>
          now.some((line) => line.key === keyOf(item))
            ? now.filter((line) => line.key !== keyOf(item))
            : [...now, lineOf(item)],
        ),
      addAll: (items) =>
        setLines((now) => [
          ...now,
          ...items.map(lineOf).filter((line) => !now.some((old) => old.key === line.key)),
        ]),
      change: (key, by) =>
        setLines((now) =>
          now
            .map((line) => (line.key === key ? { ...line, count: line.count + by } : line))
            .filter((line) => line.count > 0),
        ),
      empty: () => setLines([]),
      openBasket: () => dialog.current?.showModal(),
    };
  }, [animal, variant, lines]);

  return (
    <Context.Provider value={shop}>
      {children}
      <Basket dialog={dialog} />
    </Context.Provider>
  );
}

const things = (n: number) => `${n} ${n === 1 ? "thing" : "things"}`;

export function BasketButton() {
  const { count, total, openBasket } = useShop();
  return (
    <button
      type="button"
      className={s.basketButton}
      onClick={openBasket}
      aria-label={`Open basket, ${things(count)}, ${pounds(total)}`}
    >
      <ShoppingBasket size={20} aria-hidden="true" />
      <span>{pounds(total)}</span>
    </button>
  );
}

/** Phones only: the basket stays under the thumb once there is something in it. */
export function BasketBar() {
  const { count, total, openBasket } = useShop();
  if (count === 0) return null;
  return (
    <button type="button" className={s.basketBar} onClick={openBasket}>
      <ShoppingBasket size={20} aria-hidden="true" />
      <span>{things(count)}</span>
      <b>{pounds(total)}</b>
    </button>
  );
}

function Basket({ dialog }: { dialog: React.RefObject<HTMLDialogElement | null> }) {
  const { lines, total, count, change, empty } = useShop();
  const [van, setVan] = useState(false);
  const [done, setDone] = useState("");
  const fee = van && total < VAN_FREE ? VAN : 0;
  const close = () => dialog.current?.close();

  const order = (event: FormEvent) => {
    event.preventDefault();
    setDone(
      van
        ? `The van brings your ${things(count)} on the next round. We ring before we set off.`
        : `Your ${things(count)} will be packed and behind the counter in an hour.`,
    );
    empty();
  };

  return (
    <dialog
      ref={dialog}
      className={s.basket}
      aria-labelledby="basket-title"
      onClose={() => setDone("")}
      onClick={(event) => event.target === event.currentTarget && close()}
      onKeyDown={() => undefined}
    >
      <div className={s.basketInner}>
        <div className={s.basketHead}>
          <h2 id="basket-title">Basket</h2>
          <button type="button" className={s.iconButton} onClick={close} aria-label="Close basket">
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <div role="status">
          {done && <p className={s.basketDone}>{done} Pay when you get it.</p>}
        </div>
        {lines.length === 0 && !done && (
          <p className={s.basketEmpty}>Nothing in here yet. Start with the must-haves.</p>
        )}
        {lines.length > 0 && (
          <form onSubmit={order}>
            <ul className={s.basketLines}>
              {lines.map((line) => (
                <li key={line.key}>
                  <div>
                    <b>{line.name}</b>
                    <span>{line.owner}</span>
                  </div>
                  <div className={s.stepper}>
                    <button
                      type="button"
                      onClick={() => change(line.key, -1)}
                      aria-label={`One less: ${line.name}`}
                    >
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <span>{line.count}</span>
                    <button
                      type="button"
                      onClick={() => change(line.key, 1)}
                      aria-label={`One more: ${line.name}`}
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <span className={s.linePrice}>{pounds(line.count * line.price)}</span>
                </li>
              ))}
            </ul>
            <fieldset className={s.choice}>
              <legend>How do you want it?</legend>
              <label>
                <input type="radio" name="way" checked={!van} onChange={() => setVan(false)} />
                <span>Collect, free</span>
              </label>
              <label>
                <input type="radio" name="way" checked={van} onChange={() => setVan(true)} />
                <span>Our van, {total < VAN_FREE ? pounds(VAN) : "free"}</span>
              </label>
            </fieldset>
            <p className={s.basketTotal}>
              <span>Total</span>
              <b>{pounds(total + fee)}</b>
            </p>
            <button type="submit" className={s.button}>
              {van ? "Send the van" : "Keep it for me"}
            </button>
            <p className={s.small}>
              The van drives up to 5 miles and is free from {pounds(VAN_FREE)}.
            </p>
          </form>
        )}
      </div>
    </dialog>
  );
}
