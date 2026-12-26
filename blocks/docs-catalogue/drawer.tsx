"use client";

import { type RefObject, useEffect, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { type Card, type GroupId, groups } from "./cards";
import s from "./docs-catalogue.module.css";
import { Riffle } from "./riffle";

export type DrawerHandle = {
  card: (i: number) => HTMLElement | undefined;
  quiet: () => Promise<void>;
};

type Props = {
  ref: RefObject<DrawerHandle | null>;
  cards: Card[];
  at: number;
  hits: number[];
  searching: boolean;
  label: string;
  onAt: (i: number) => void;
  onOpen: (i: number) => void;
};

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const colours: Record<GroupId, string> = {
  start: "var(--sec-tab-1)",
  dates: "var(--sec-tab-2)",
  reckoning: "var(--sec-tab-3)",
  calendar: "var(--sec-tab-4)",
  words: "var(--sec-tab-5)",
};

export function Drawer({ ref, cards, at, hits, searching, label, onAt, onOpen }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const riffle = useRef<Riffle | null>(null);
  const start = useRef(at);
  start.current = at;

  useImperativeHandle(ref, () => ({
    card: (i) => riffle.current?.card(i),
    quiet: () => riffle.current?.quiet() ?? Promise.resolve(),
  }));

  useLayoutEffect(() => {
    if (!stage.current) return;
    const r = new Riffle(stage.current, calm);
    riffle.current = r;
    return () => {
      riffle.current = null;
      r.close();
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: another drawer means other cards in the page
  useLayoutEffect(() => {
    riffle.current?.fill(start.current);
  }, [cards]);

  useEffect(() => {
    riffle.current?.go(at);
  }, [at]);

  useEffect(() => {
    riffle.current?.lift((i) => (!searching || !hits.includes(i) ? 0 : i === at ? 34 : 14));
  }, [at, hits, searching]);

  const hold = useRef<{ x: number; y: number; moved: boolean; card: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  // The wheel turns the cards only while the drawer is in use, and lets go at both ends.
  const wheel = useRef({ at, last: cards.length - 1, onAt });
  wheel.current = { at, last: cards.length - 1, onAt };
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let sum = 0;
    const turn = (e: WheelEvent) => {
      if (!el.parentElement?.contains(document.activeElement) || e.ctrlKey) return;
      const { at: now, last, onAt: move } = wheel.current;
      const by = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if ((by > 0 && now === last) || (by < 0 && now === 0)) return;
      e.preventDefault();
      sum += by;
      const steps = Math.trunc(sum / 60);
      if (!steps) return;
      sum -= steps * 60;
      move(Math.max(0, Math.min(last, now + steps)));
    };
    el.addEventListener("wheel", turn, { passive: false });
    return () => el.removeEventListener("wheel", turn);
  }, []);

  return (
    <div className={s.drawer} ref={box}>
      <div
        className={s.well}
        aria-hidden="true"
        onPointerDown={(e) => {
          if (e.button) return;
          const card = (e.target as HTMLElement).closest<HTMLElement>("[data-card]");
          hold.current = {
            x: e.clientX,
            y: e.clientY,
            moved: false,
            card: card ? Number(card.dataset.card) : -1,
          };
        }}
        onPointerMove={(e) => {
          const h = hold.current;
          if (!h) return;
          if (!h.moved && Math.hypot(e.clientX - h.x, e.clientY - h.y) < 7) return;
          if (!h.moved) e.currentTarget.setPointerCapture(e.pointerId);
          h.moved = true;
          riffle.current?.drag((h.x - e.clientX) / 34);
          h.x = e.clientX;
        }}
        onPointerCancel={() => {
          hold.current = null;
          riffle.current?.go(at);
        }}
        onPointerUp={() => {
          const h = hold.current;
          hold.current = null;
          if (!h) return;
          if (h.moved) {
            const to = Math.max(0, Math.min(cards.length - 1, riffle.current?.at ?? at));
            riffle.current?.go(to);
            onAt(to);
          } else if (h.card === at) onOpen(at);
          else if (h.card >= 0) onAt(h.card);
        }}
      >
        <div className={s.stage} ref={stage}>
          <span className={s.floor} />
          <span className={s.wall} data-side="left" />
          <span className={s.wall} data-side="right" />
          {cards.map((c, i) => (
            <div
              key={c.id}
              className={s.card}
              data-card={i}
              data-miss={searching && !hits.includes(i)}
              style={{ "--tab": colours[c.group], "--cut": i % 5 } as React.CSSProperties}
            >
              <b className={s.tab}>{c.name}</b>
              <div className={s.face} data-face>
                <b>{c.name}</b>
                <code>{c.sign}</code>
                <p>{c.line}</p>
                <i>{i + 1}</i>
              </div>
              <span className={s.back} />
              <span className={s.shade} data-shade />
            </div>
          ))}
        </div>
      </div>
      <div className={s.front}>
        <p>{label}</p>
        <div>
          {groups.map((g) => {
            const first = cards.findIndex((c) => c.group === g.id);
            return (
              <button
                key={g.id}
                type="button"
                aria-pressed={cards[at]?.group === g.id}
                style={{ "--tab": colours[g.id] } as React.CSSProperties}
                onClick={() => onAt(first)}
              >
                {g.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
