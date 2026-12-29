"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./grocer-corner.module.css";
import { Pack } from "./packs";
import { type Product, pounds, SHELVES, type Shelf } from "./products";
import { useShop } from "./shop-state";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** One pack in the queue. Depth 0 stands at the edge; a smaller depth lets CSS slide it forward. */
function Unit({ id, depth }: { id: string; depth: number }) {
  const { live } = useShop();
  const ref = useRef<HTMLSpanElement>(null);
  const first = useRef(depth);

  useBeforePaint(() => {
    if (!live.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const back = first.current === 0;
    const run = ref.current?.animate(
      back
        ? [
            { translate: "0 -56px", opacity: 0 },
            { translate: "0 0", opacity: 1 },
          ]
        : [{ opacity: 0 }, { opacity: 1 }],
      {
        duration: back ? 380 : 320,
        delay: back ? 0 : 260,
        easing: "cubic-bezier(0.3, 0.9, 0.3, 1)",
        fill: "backwards",
      },
    );
    return () => run?.cancel();
  }, [live]);

  return (
    <span ref={ref} className={s.unit} data-depth={depth}>
      <Pack id={id} />
    </span>
  );
}

function Slot({ product }: { product: Product }) {
  const { count, take } = useShop();
  const taken = count(product.id);
  const left = product.stock - taken;
  const queue = Array.from({ length: Math.min(3, left) }, (_, depth) => ({
    depth,
    key: `${product.id}-${taken + depth}`,
  }));

  return (
    <li className={s.slot} data-slot={product.id}>
      <button
        type="button"
        className={s.take}
        aria-disabled={left === 0}
        aria-label={
          left === 0
            ? `${product.brand} ${product.name}: you have the last one`
            : `Take ${product.brand} ${product.name}, ${product.size}, ${pounds(product.price)}`
        }
        onClick={() => take([product.id])}
      >
        <span className={s.place}>
          {queue.map((unit) => (
            <Unit key={unit.key} id={product.id} depth={unit.depth} />
          ))}
          {left === 0 && <span className={s.gone}>You have the last one</span>}
        </span>
        <span className={s.tag}>
          <span className={s.price}>
            {pounds(product.price)}
            {taken > 0 && (
              <b key={taken} className={s.taken}>
                {taken}
              </b>
            )}
          </span>
          <span className={s.what}>
            {product.name}
            <br />
            {product.size}
          </span>
        </span>
      </button>
    </li>
  );
}

function ShelfRow({ shelf }: { shelf: Shelf }) {
  const row = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  const look = () => {
    const el = row.current;
    if (!el) return;
    const start = el.scrollLeft < 8;
    const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
    setEnds((was) => (was.start === start && was.end === end ? was : { start, end }));
  };

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const watch = new ResizeObserver(look);
    watch.observe(el);
    return () => watch.disconnect();
  });

  const walk = (way: number) => {
    const el = row.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollBy({ left: way * el.clientWidth * 0.75, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <section className={s.shelf} aria-labelledby={`shelf-${shelf.id}`} id={shelf.id}>
      <div className={s.shelfHead}>
        <h2 id={`shelf-${shelf.id}`}>{shelf.name}</h2>
        <div className={s.arrows} data-idle={ends.start && ends.end}>
          <button
            type="button"
            aria-label={`${shelf.name}: walk left`}
            aria-disabled={ends.start}
            onClick={() => walk(-1)}
          >
            <ArrowLeft aria-hidden="true" size={22} />
          </button>
          <button
            type="button"
            aria-label={`${shelf.name}: walk right`}
            aria-disabled={ends.end}
            onClick={() => walk(1)}
          >
            <ArrowRight aria-hidden="true" size={22} />
          </button>
        </div>
      </div>
      <ul
        ref={row}
        className={s.row}
        onScroll={look}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling row must be reachable by keyboard
        tabIndex={0}
        aria-label={`${shelf.name} shelf`}
      >
        {shelf.products.map((product) => (
          <Slot key={product.id} product={product} />
        ))}
      </ul>
    </section>
  );
}

export function Shelves() {
  return (
    <div className={s.shelves} data-behind>
      {SHELVES.map((shelf) => (
        <ShelfRow key={shelf.id} shelf={shelf} />
      ))}
    </div>
  );
}
