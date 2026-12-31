"use client";

import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { createContext, type ReactNode, useContext, useRef, useState } from "react";
import s from "./ceramics-shop.module.css";
import { FREE_FROM, PIECES, POSTAGE, pounds } from "./pieces";

type Bag = {
  count: Record<string, number>;
  total: number;
  put: (id: string, by: number) => void;
  open: () => void;
};
const BagContext = createContext<Bag | null>(null);
export function useBag() {
  const bag = useContext(BagContext);
  if (!bag) throw new Error("useBag needs a BagProvider");
  return bag;
}

export function BagProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState<Record<string, number>>({});
  const [sent, setSent] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const lines = PIECES.filter((p) => count[p.id]);
  const total = lines.reduce((n, p) => n + count[p.id], 0);
  const sum = lines.reduce((n, p) => n + count[p.id] * p.price, 0);
  const post = sum >= FREE_FROM ? 0 : POSTAGE;

  const put = (id: string, by: number) => {
    const piece = PIECES.find((p) => p.id === id);
    if (!piece) return;
    setSent(false);
    setCount((c) => ({ ...c, [id]: Math.max(0, Math.min(piece.left, (c[id] ?? 0) + by)) }));
  };

  return (
    <BagContext.Provider value={{ count, total, put, open: () => dialog.current?.showModal() }}>
      {children}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes a dialog already, the click is for the backdrop */}
      <dialog
        ref={dialog}
        className={s.bag}
        aria-labelledby="bag-title"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <div>
          <header>
            <h2 id="bag-title">Your bag</h2>
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
              <X size={24} aria-hidden="true" />
            </button>
          </header>
          {sent ? (
            <p className={s.sent} role="status">
              Thank you. We wrap it on Monday, two boxes deep, and write to you when it leaves.
            </p>
          ) : lines.length === 0 ? (
            <p className={s.sent}>Nothing in it yet. The shelf is just behind this.</p>
          ) : (
            <>
              <ul>
                {lines.map((p) => (
                  <li key={p.id}>
                    {/* biome-ignore lint/performance/noImgElement: plain local webp */}
                    <img src={p.src} alt="" />
                    <span>
                      <b>{p.name}</b>
                      {pounds(p.price * count[p.id])}
                    </span>
                    <span className={s.step}>
                      <button
                        type="button"
                        aria-label={`One ${p.name} less`}
                        onClick={() => put(p.id, -1)}
                      >
                        <Minus size={18} aria-hidden="true" />
                      </button>
                      <output>{count[p.id]}</output>
                      <button
                        type="button"
                        aria-label={`One ${p.name} more`}
                        disabled={count[p.id] === p.left}
                        onClick={() => put(p.id, 1)}
                      >
                        <Plus size={18} aria-hidden="true" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
              <dl>
                <div>
                  <dt>Pots</dt>
                  <dd>{pounds(sum)}</dd>
                </div>
                <div>
                  <dt>Postage, insured</dt>
                  <dd>{post ? pounds(post) : "Free"}</dd>
                </div>
                <div>
                  <dt>Together</dt>
                  <dd>{pounds(sum + post)}</dd>
                </div>
              </dl>
              <p className={s.nearly}>
                {post
                  ? `${pounds(FREE_FROM - sum)} more and the postage is ours.`
                  : `Postage is ours from ${pounds(FREE_FROM)}.`}
              </p>
              <button
                type="button"
                className={s.solid}
                onClick={() => {
                  setSent(true);
                  setCount({});
                }}
              >
                Order for {pounds(sum + post)}
              </button>
            </>
          )}
        </div>
      </dialog>
    </BagContext.Provider>
  );
}

export function BagButton() {
  const { total, open } = useBag();
  return (
    <button type="button" className={s.bagButton} onClick={open}>
      <ShoppingBag size={20} aria-hidden="true" />
      Bag
      <b>{total}</b>
    </button>
  );
}
