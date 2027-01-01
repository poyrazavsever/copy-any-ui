"use client";

import { Minus, Plus, Search, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { goods, type Line, matches, orders, pounds, things } from "./data";
import { Journey } from "./journey";
import s from "./my-orders.module.css";
import { Past } from "./past";

function Basket({ lines, onSet }: { lines: Line[]; onSet: (lines: Line[]) => void }) {
  const change = (id: Line["id"], by: number) =>
    onSet(
      lines.flatMap((l) =>
        l.id !== id ? [l] : l.count + by > 0 ? [{ id, count: l.count + by }] : [],
      ),
    );
  return (
    <div className={s.basket} id="orders-basket">
      <h2>Your basket</h2>
      {lines.length ? (
        <>
          <ul>
            {lines.map((l) => (
              <li key={l.id}>
                {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
                <img src={things[l.id].photo} alt="" data-paper={things[l.id].paper} />
                <span>{things[l.id].name}</span>
                <button
                  type="button"
                  aria-label={`One ${things[l.id].name} less`}
                  onClick={() => change(l.id, -1)}
                >
                  <Minus aria-hidden="true" />
                </button>
                <output>{l.count}</output>
                <button
                  type="button"
                  aria-label={`One ${things[l.id].name} more`}
                  onClick={() => change(l.id, 1)}
                >
                  <Plus aria-hidden="true" />
                </button>
                <b>{pounds(things[l.id].price * l.count)}</b>
              </li>
            ))}
          </ul>
          <p>
            Together <b>{pounds(goods(lines))}</b>
          </p>
          <p className={s.small}>Delivery is added at the checkout.</p>
        </>
      ) : (
        <p className={s.small}>Nothing in it yet. Open an old order to buy the same again.</p>
      )}
    </div>
  );
}

export function Account() {
  const [find, setFind] = useState("");
  const [basket, setBasket] = useState<Line[]>([]);
  const [isOpen, setOpen] = useState(false);
  const corner = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = orders.filter((o) => matches(o, find));
  const count = basket.reduce((n, l) => n + l.count, 0);

  useEffect(() => {
    if (!isOpen) return;
    const away = (e: PointerEvent) => {
      if (!corner.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [isOpen]);

  const again = (lines: Line[]) => {
    setBasket((now) => {
      const next = [...now];
      for (const l of lines) {
        const at = next.findIndex((x) => x.id === l.id);
        if (at < 0) next.push({ ...l });
        else next[at] = { id: l.id, count: next[at].count + l.count };
      }
      return next;
    });
    setOpen(true);
  };

  return (
    <>
      <header className={s.header}>
        <p>Oddlow</p>
        <div className={s.corner} ref={corner}>
          <button
            ref={button}
            type="button"
            aria-expanded={isOpen}
            aria-controls="orders-basket"
            onClick={() => setOpen(!isOpen)}
          >
            <ShoppingBag aria-hidden="true" />
            Basket <span role="status">{count}</span>
          </button>
          {isOpen && <Basket lines={basket} onSet={setBasket} />}
        </div>
      </header>
      <main>
        <Journey />
        <div className={s.past}>
          <div className={s.find}>
            <label>
              <Search aria-hidden="true" />
              <span className={s.hidden}>Search your orders</span>
              <input
                type="search"
                placeholder="Search by thing, number or month"
                value={find}
                onChange={(e) => setFind(e.target.value)}
              />
            </label>
            <p role="status">{find.trim() && `${list.length} of ${orders.length} orders`}</p>
          </div>
          {list.length ? (
            <Past list={list} onAgain={again} />
          ) : (
            <p className={s.none}>
              No order with “{find.trim()}”. Try “jug”, “stool” or a number such as 3098.
            </p>
          )}
        </div>
      </main>
    </>
  );
}
