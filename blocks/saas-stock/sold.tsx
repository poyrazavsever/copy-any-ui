"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { type CSSProperties, useLayoutEffect, useRef, useState } from "react";
import { PRODUCTS, type Product, pounds } from "./data";
import s from "./saas-stock.module.css";

type Key = "sold" | "takings" | "kept";

const COLUMNS: { key: Key; label: string; of: (p: Product) => number }[] = [
  { key: "sold", label: "Sold", of: (p) => p.sold },
  { key: "takings", label: "Takings", of: (p) => p.sold * p.price },
  { key: "kept", label: "You keep", of: (p) => p.sold * (p.price - p.cost) },
];
const show = (key: Key, n: number) => (key === "sold" ? String(n) : pounds(n));

export function Sold() {
  const [key, setKey] = useState<Key>("kept");
  const [up, setUp] = useState(false);
  const body = useRef<HTMLTableSectionElement>(null);
  const tops = useRef(new Map<string, number>());

  const of = (COLUMNS.find((c) => c.key === key) ?? COLUMNS[0]).of;
  const most = Math.max(...PRODUCTS.map(of));
  const rows = [...PRODUCTS].sort((a, b) => (up ? of(a) - of(b) : of(b) - of(a)));
  const order = rows.map((p) => p.id).join();

  // Rows slide from their old place to the new one.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the order changes
  useLayoutEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const row of body.current?.rows ?? []) {
      const id = row.dataset.id ?? "";
      const before = tops.current.get(id);
      const now = row.offsetTop;
      tops.current.set(id, now);
      if (still || before === undefined || before === now) continue;
      row.animate([{ transform: `translateY(${before - now}px)` }, { transform: "none" }], {
        duration: 420,
        easing: "cubic-bezier(.2,.8,.2,1)",
      });
    }
  }, [order]);

  const sort = (next: Key) => {
    setUp(next === key ? !up : false);
    setKey(next);
  };

  return (
    <section className={s.sold} id="sold" aria-labelledby="sold-title">
      <h2 id="sold-title">Sardines sell better. Twine earns more.</h2>
      <table>
        <caption>Gannet Stores, last 28 days, before VAT. Sort it by any column.</caption>
        <thead>
          <tr>
            <th scope="col">Product</th>
            {COLUMNS.map((c) => (
              <th
                scope="col"
                key={c.key}
                aria-sort={c.key === key ? (up ? "ascending" : "descending") : undefined}
              >
                <button type="button" onClick={() => sort(c.key)}>
                  {c.key === key && up ? (
                    <ArrowUp size={18} aria-hidden="true" />
                  ) : (
                    <ArrowDown size={18} aria-hidden="true" />
                  )}
                  {c.label}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody ref={body}>
          {rows.map((p) => (
            <tr
              key={p.id}
              data-id={p.id}
              style={{ "--part": (of(p) / most).toFixed(4) } as CSSProperties}
            >
              <th scope="row">{p.name}</th>
              {COLUMNS.map((c) => (
                <td key={c.key} data-on={c.key === key || undefined}>
                  {show(c.key, c.of(p))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Together</th>
            {COLUMNS.map((c) => (
              <td key={c.key}>
                {show(
                  c.key,
                  PRODUCTS.reduce((t, p) => t + c.of(p), 0),
                )}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </section>
  );
}
