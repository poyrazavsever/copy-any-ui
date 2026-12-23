"use client";

import { Plus, ShoppingBag } from "lucide-react";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { type Chair, chairs, materials, types } from "./chairs";
import s from "./shop-grid.module.css";

const EASE = "cubic-bezier(0.3, 0.9, 0.2, 1)";

type Filter = { type: string | null; material: string | null };

const match = (f: Filter) =>
  chairs.filter(
    (c) => (!f.type || c.type === f.type) && (!f.material || c.material === f.material),
  );

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Shop({ title }: { title: ReactNode }) {
  const [filter, setFilter] = useState<Filter>({ type: null, material: null });
  const [bag, setBag] = useState(0);
  const grid = useRef<HTMLUListElement>(null);
  const bagRef = useRef<HTMLAnchorElement>(null);
  const before = useRef<Map<string, { rect: DOMRect; node: HTMLElement }> | null>(null);
  const shown = match(filter);

  const toggle = (key: keyof Filter, value: string) => {
    if (!grid.current) return;
    const snap: NonNullable<typeof before.current> = new Map();
    for (const el of grid.current.querySelectorAll<HTMLElement>("[data-id]")) {
      snap.set(el.dataset.id as string, {
        rect: el.getBoundingClientRect(),
        node: el.cloneNode(true) as HTMLElement,
      });
    }
    before.current = snap;
    setFilter((f) => ({ ...f, [key]: f[key] === value ? null : value }));
  };

  // FLIP: tiles that stay glide to their new cell, the rest shrink away or grow in.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once per filter change
  useLayoutEffect(() => {
    const el = grid.current;
    const old = before.current;
    before.current = null;
    if (!el || !old || calm()) return;
    for (const g of el.querySelectorAll("[data-ghost]")) g.remove();
    const tiles = [...el.querySelectorAll<HTMLElement>("[data-id]")];
    for (const t of tiles) for (const a of t.getAnimations()) a.cancel();
    const base = el.getBoundingClientRect();

    tiles.forEach((t, i) => {
      const was = old.get(t.dataset.id as string);
      const now = t.getBoundingClientRect();
      old.delete(t.dataset.id as string);
      if (was) {
        const dx = was.rect.left - now.left;
        const dy = was.rect.top - now.top;
        if (dx || dy)
          t.animate(
            [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }],
            { duration: 700, easing: EASE, delay: i * 18, fill: "backwards" },
          );
      } else
        t.animate(
          [
            { opacity: 0, transform: "scale(0.9)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 520,
            easing: EASE,
            delay: 160 + i * 22,
            fill: "backwards",
          },
        );
    });
    for (const { rect, node } of old.values()) {
      node.removeAttribute("data-id");
      node.dataset.ghost = "";
      node.inert = true;
      node.setAttribute("aria-hidden", "true");
      Object.assign(node.style, {
        position: "absolute",
        left: `${rect.left - base.left}px`,
        top: `${rect.top - base.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        animation: "none",
      });
      el.append(node);
      node.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(0.9)" }], {
        duration: 260,
        easing: "ease-out",
        fill: "forwards",
      }).onfinish = () => node.remove();
    }
  }, [filter]);

  /** Throws a small copy of the chair into the bag. The count changes when it lands. */
  const add = (img: HTMLImageElement | null) => {
    const target = bagRef.current;
    const land = () => {
      setBag((n) => n + 1);
      if (!calm())
        target?.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(1.16)", offset: 0.35 },
            { transform: "scale(1)" },
          ],
          { duration: 420, easing: "ease-out" },
        );
    };
    if (!img || !target || calm()) return land();

    const from = img.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    // x and y run on separate elements with separate easing, which is what bends the path.
    const x = document.createElement("div");
    const y = img.cloneNode() as HTMLImageElement;
    x.className = s.flyer;
    y.removeAttribute("class");
    Object.assign(x.style, {
      left: `${from.left}px`,
      top: `${from.top}px`,
      width: `${from.width}px`,
      height: `${from.height}px`,
    });
    x.append(y);
    bagRef.current?.closest("section")?.append(x);
    const duration = 620 + Math.min(Math.hypot(dx, dy) * 0.28, 320);
    const lift = Math.min(-90, dy - 70);
    x.animate([{ transform: "none" }, { transform: `translateX(${dx}px)` }], {
      duration,
      easing: "cubic-bezier(0.45, 0.05, 0.7, 0.85)",
      fill: "forwards",
    });
    y.animate(
      [
        { transform: "translateY(0) scale(1)", easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
        {
          transform: `translateY(${lift}px) scale(0.42)`,
          offset: 0.68,
          easing: "cubic-bezier(0.5, 0, 0.9, 0.6)",
        },
        { transform: `translateY(${dy}px) scale(0.1)` },
      ],
      { duration, fill: "forwards" },
    ).onfinish = () => {
      x.remove();
      land();
    };
  };

  const chip = (key: keyof Filter, value: string) => {
    const on = filter[key] === value;
    return (
      <button
        key={value}
        type="button"
        aria-pressed={on}
        disabled={!on && match({ ...filter, [key]: value }).length === 0}
        onClick={() => toggle(key, value)}
      >
        {value}
      </button>
    );
  };

  return (
    <>
      {title}
      <div className={s.bar}>
        <fieldset className={s.chips}>
          <legend className={s.srOnly}>Type</legend>
          {types.map((t) => chip("type", t))}
        </fieldset>
        <fieldset className={s.chips}>
          <legend className={s.srOnly}>Material</legend>
          {materials.map((m) => chip("material", m))}
        </fieldset>
        <a ref={bagRef} href="#bag" className={s.bag} aria-label={`Bag, ${bag} items`}>
          <ShoppingBag aria-hidden />
          <span key={bag}>{bag}</span>
        </a>
      </div>
      <p className={s.srOnly} aria-live="polite">
        {shown.length} pieces shown, {bag} in the bag
      </p>
      <ul ref={grid} className={s.grid}>
        {shown.map((c) => (
          <Tile key={c.id} chair={c} order={chairs.indexOf(c)} onAdd={add} />
        ))}
      </ul>
    </>
  );
}

function Tile({
  chair: c,
  order,
  onAdd,
}: {
  chair: Chair;
  order: number;
  onAdd: (img: HTMLImageElement | null) => void;
}) {
  const [turned, setTurned] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const [finish] = c.finishes[turned ? 1 : 0];
  const [other] = c.finishes[turned ? 0 : 1];

  return (
    <li
      data-id={c.id}
      data-turned={turned || undefined}
      className={s.tile}
      style={{ animationDelay: `${100 + order * 50}ms` }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setTurned(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setTurned(false)}
    >
      <h3>{c.name}</h3>
      <button
        type="button"
        className={s.swatches}
        aria-label={`Show ${c.name} in ${other}`}
        onClick={() => setTurned((v) => !v)}
      >
        {c.finishes.map(([name, colour]) => (
          <span key={name} style={{ background: colour }} />
        ))}
      </button>
      <div ref={stage} className={s.stage} style={{ "--scale": c.scale } as React.CSSProperties}>
        {["", "-alt"].map((v, i) => (
          // biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly
          <img
            key={v}
            src={`/sections/shop-grid/${c.id}${v}.webp`}
            alt={i === (turned ? 1 : 0) ? `${c.name} in ${finish}` : ""}
            draggable={false}
          />
        ))}
      </div>
      <div className={s.slip}>
        <p>
          <span className={s.size}>{c.size}</span>
          <span className={s.price}>€{c.price}</span>
        </p>
        <button
          type="button"
          aria-label={`Add ${c.name} in ${finish} to bag`}
          onClick={() => onAdd(stage.current?.querySelectorAll("img")[turned ? 1 : 0] ?? null)}
        >
          <Plus aria-hidden />
        </button>
      </div>
    </li>
  );
}
