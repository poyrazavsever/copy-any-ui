"use client";

import { Minus, Plus, X } from "lucide-react";
import {
  createContext,
  type ReactNode,
  type RefObject,
  use,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./headphone-launch.module.css";
import { delivery, type Finish } from "./shop";

export type Item = { id: string; name: string; price: number };
type Line = Item & { count: number };

type Shop = {
  finish: Finish;
  setFinish: (f: Finish) => void;
  lines: Line[];
  add: (i: Item, open?: boolean) => void;
  change: (id: string, by: number) => void;
  dialog: RefObject<HTMLDialogElement | null>;
  root: RefObject<HTMLDivElement | null>;
};

const Context = createContext<Shop | null>(null);
export const useShop = () => {
  const v = use(Context);
  if (!v) throw new Error("useShop needs ShopRoot");
  return v;
};

export function ShopRoot({ children }: { children: ReactNode }) {
  const [finish, setFinish] = useState<Finish>("tomato");
  const [lines, setLines] = useState<Line[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const add = useCallback((i: Item, open = true) => {
    setLines((l) =>
      l.some((x) => x.id === i.id)
        ? l.map((x) => (x.id === i.id ? { ...x, count: x.count + 1 } : x))
        : [...l, { ...i, count: 1 }],
    );
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, []);
  const change = useCallback((id: string, by: number) => {
    setLines((l) =>
      l.map((x) => (x.id === id ? { ...x, count: x.count + by } : x)).filter((x) => x.count > 0),
    );
  }, []);
  const value = useMemo(
    () => ({ finish, setFinish, lines, add, change, dialog, root }),
    [finish, lines, add, change],
  );
  return (
    <Context value={value}>
      <div ref={root} className={s.page}>
        {children}
        <Bag />
      </div>
    </Context>
  );
}

export function BagButton() {
  const { lines, dialog } = useShop();
  const n = lines.reduce((a, l) => a + l.count, 0);
  return (
    <button type="button" className={s.bagButton} onClick={() => dialog.current?.showModal()}>
      Bag <span>{n}</span>
    </button>
  );
}

function Bag() {
  const { lines, change, dialog } = useShop();
  const [done, setDone] = useState(false);
  const sum = lines.reduce((a, l) => a + l.count * l.price, 0);
  const post = delivery(sum);
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a native dialog
    <dialog
      ref={dialog}
      className={s.bag}
      aria-labelledby="bag-title"
      onClose={() => setDone(false)}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div>
        <header>
          <h2 id="bag-title">Your bag</h2>
          <button type="button" aria-label="Close the bag" onClick={() => dialog.current?.close()}>
            <X aria-hidden="true" />
          </button>
        </header>
        {lines.length === 0 ? (
          <p>Nothing in here yet. Quiet, isn't it?</p>
        ) : (
          <ul>
            {lines.map((l) => (
              <li key={l.id}>
                <strong>{l.name}</strong>
                <span className={s.count}>
                  <button
                    type="button"
                    aria-label={`One less: ${l.name}`}
                    onClick={() => change(l.id, -1)}
                  >
                    <Minus aria-hidden="true" />
                  </button>
                  {l.count}
                  <button
                    type="button"
                    aria-label={`One more: ${l.name}`}
                    onClick={() => change(l.id, 1)}
                  >
                    <Plus aria-hidden="true" />
                  </button>
                </span>
                <span>£{l.price * l.count}</span>
              </li>
            ))}
          </ul>
        )}
        {lines.length > 0 && (
          <footer>
            <p>
              Delivery <span>{post ? `£${post}` : "Free"}</span>
            </p>
            <p className={s.total}>
              Total <span>£{sum + post}</span>
            </p>
            <button type="button" className={s.solid} onClick={() => setDone(true)}>
              Check out
            </button>
            <p role="status">
              {done ? "This is a demo shop, so it ends here. Nothing was charged." : ""}
            </p>
          </footer>
        )}
      </div>
    </dialog>
  );
}
