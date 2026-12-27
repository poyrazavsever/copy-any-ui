"use client";

import { ShoppingBag, X } from "lucide-react";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { type Book, byId, pounds } from "./books";
import s from "./bookshop.module.css";
import { tones } from "./covers";
import { Reader, type Trip } from "./reader";
import { Shelf } from "./shelf";

const POST = 3.5;

type Shop = {
  shelf: Shelf;
  /** Books in the basket and books already bought: neither is on the shelf. */
  basket: string[];
  sold: string[];
  /** Pull a book out, from its spine or from a cover shown elsewhere on the page. */
  open: (id: string, from?: HTMLElement | null) => void;
  reading: string | null;
};

const ShopContext = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [shelf] = useState(() => new Shelf());
  const [basket, setBasket] = useState<string[]>([]);
  const [sold, setSold] = useState<string[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [reading, setReading] = useState<string | null>(null);
  const bag = useRef<HTMLButtonElement>(null);

  const open = useCallback((id: string, from?: HTMLElement | null) => {
    setTrips((all) => (all.some((t) => t.id === id) ? all : [...all, { id, from: from ?? null }]));
    setReading(id);
  }, []);
  const landed = useCallback((id: string, bought: boolean) => {
    setTrips((all) => all.filter((t) => t.id !== id));
    if (bought) setBasket((all) => (all.includes(id) ? all : [...all, id]));
  }, []);
  const putBack = (id: string) => {
    setBasket((all) => all.filter((b) => b !== id));
    shelf.take(id, false);
    const node = shelf.spine(id);
    if (node) node.style.visibility = "";
  };

  const shop = useMemo<Shop>(
    () => ({ shelf, basket, sold, open, reading }),
    [shelf, basket, sold, open, reading],
  );

  return (
    <ShopContext value={shop}>
      {children}
      <Reader
        trips={trips}
        reading={reading}
        onRead={setReading}
        onLanded={landed}
        onOpen={open}
        bag={bag}
      />
      <Basket
        bag={bag}
        books={basket.map(byId)}
        onRemove={putBack}
        onOrder={() => {
          setSold((all) => [...all, ...basket]);
          setBasket([]);
        }}
      />
    </ShopContext>
  );
}

function Basket({
  bag,
  books,
  onRemove,
  onOrder,
}: {
  bag: React.RefObject<HTMLButtonElement | null>;
  books: Book[];
  onRemove: (id: string) => void;
  onOrder: () => void;
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  const [post, setPost] = useState(false);
  const [done, setDone] = useState("");
  const goods = books.reduce((n, b) => n + b.price, 0);
  const total = goods + (post ? POST : 0);
  const count = books.length;

  useEffect(() => {
    if (count) setDone("");
  }, [count]);

  return (
    <>
      <button
        ref={bag}
        type="button"
        className={s.bag}
        data-full={count > 0}
        aria-label={`Basket, ${count} ${count === 1 ? "book" : "books"}`}
        onClick={() => drawer.current?.showModal()}
      >
        <ShoppingBag aria-hidden="true" />
        <span className={s.bagWord}>Basket</span>
        <b key={count}>{count}</b>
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
              <X aria-hidden="true" />
            </button>
          </div>
          {done ? (
            <p className={s.drawerNote} role="status">
              {done}
            </p>
          ) : count ? (
            <>
              <ul className={s.basketList}>
                {books.map((b) => (
                  <li key={b.id} style={tones(b)}>
                    <div>
                      <h3>{b.title}</h3>
                      <p>{b.author}</p>
                    </div>
                    <span>{pounds(b.price)}</span>
                    <button
                      type="button"
                      aria-label={`Put ${b.title} back on the shelf`}
                      onClick={() => onRemove(b.id)}
                    >
                      <X aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
              <fieldset className={s.how}>
                <legend className={s.hidden}>How do you want them?</legend>
                <label>
                  <input type="radio" name="how" checked={!post} onChange={() => setPost(false)} />
                  <span>Fetch them</span>
                  <span>Free</span>
                </label>
                <label>
                  <input type="radio" name="how" checked={post} onChange={() => setPost(true)} />
                  <span>By post</span>
                  <span>{pounds(POST)}</span>
                </label>
              </fieldset>
              <button
                type="button"
                className={s.button}
                onClick={() => {
                  setDone(
                    post
                      ? "Thank you. We wrap in the morning and the post goes at four."
                      : "Thank you. They are behind the till with your name on.",
                  );
                  onOrder();
                }}
              >
                Order for {pounds(total)}
              </button>
            </>
          ) : (
            <p className={s.drawerNote}>Nothing yet. The shelf is still full.</p>
          )}
        </div>
      </dialog>
    </>
  );
}
