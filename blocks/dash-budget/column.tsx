"use client";

import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import s from "./dash-budget.module.css";
import { euros, INCOME, type Plan, type Pot, whole } from "./data";
import { Roll } from "./roll";

export const FREE = "free";
/** Labels need this much of the height, in percent. */
const ROOM = 6;

/** Labels sit beside their layer and make way when layers get thin. */
function spread(wanted: number[]) {
  const at = [...wanted];
  for (let i = 0; i < at.length; i++) at[i] = Math.max(at[i], i ? at[i - 1] + ROOM : ROOM / 2);
  for (let i = at.length - 1; i >= 0; i--)
    at[i] = Math.min(at[i], i < at.length - 1 ? at[i + 1] - ROOM : 100 - ROOM / 2);
  return at;
}

type Props = {
  pots: Pot[];
  plan: Plan;
  free: number;
  spent: Record<string, number>;
  chosen: string;
  /** What the amounts are: left this month, planned in the next. */
  word: string;
  onPick: (pot: string) => void;
  /** Money goes from the layer above an edge to the one below. */
  onMove: (upper: string, lower: string, change: (now: number) => number) => void;
};

export function Column({ pots, plan, free, spent, chosen, word, onPick, onMove }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const start = useRef<{ y: number; cents: number } | null>(null);
  const [held, setHeld] = useState<string | null>(null);

  let y = 0;
  const layers = [
    { id: FREE, name: "No place yet", cents: free },
    ...pots.map((p) => ({ id: p.id, name: p.name, cents: plan[p.id] })),
  ].map((l) => {
    const top = y;
    y += (l.cents / INCOME) * 100;
    return { ...l, top, height: (l.cents / INCOME) * 100 };
  });
  const named = layers.filter((l) => l.id !== FREE || l.cents > 0);
  const at = spread(named.map((l) => l.top + l.height / 2));

  const drag = (upper: string, lower: string) => (e: PointerEvent) => {
    if (!start.current || !box.current) return;
    const px = start.current.y - e.clientY;
    const wanted = Math.round(((px / box.current.clientHeight) * INCOME) / 500) * 500;
    const target = start.current.cents + wanted;
    onMove(upper, lower, () => target);
  };
  const keys = (upper: string, lower: string) => (e: KeyboardEvent) => {
    const by = {
      ArrowUp: 10,
      ArrowRight: 10,
      ArrowDown: -10,
      ArrowLeft: -10,
      PageUp: 50,
      PageDown: -50,
    }[e.key];
    if (!by) return;
    e.preventDefault();
    onMove(upper, lower, (now) => now + by * 100);
  };
  const drop = () => {
    start.current = null;
    setHeld(null);
  };

  return (
    <div className={s.month} data-held={held !== null}>
      <ul className={s.names}>
        {named.map((l, i) => {
          const pot = pots.find((p) => p.id === l.id);
          const left = l.cents - (spent[l.id] ?? 0);
          return (
            <li key={l.id} style={{ top: `${at[i]}%` }}>
              {pot ? (
                <button type="button" aria-pressed={chosen === l.id} onClick={() => onPick(l.id)}>
                  <b>{l.name}</b>
                  <span data-over={left < 0}>
                    <Roll>{whole(left)}</Roll> {left < 0 ? "over" : pot.saving ? "aside" : word}
                  </span>
                </button>
              ) : (
                <p>
                  <b>{l.name}</b>
                  <span>
                    <Roll>{whole(l.cents)}</Roll>
                  </span>
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <div ref={box} className={s.column}>
        {layers.map((l) => {
          const pot = pots.find((p) => p.id === l.id);
          const part = l.cents ? Math.min(1, (spent[l.id] ?? 0) / l.cents) : 0;
          return (
            // biome-ignore lint/a11y/noStaticElementInteractions: the names beside it are the buttons
            // biome-ignore lint/a11y/useKeyWithClickEvents: the names beside it are the buttons
            <div
              key={l.id}
              className={s.layer}
              data-free={l.id === FREE}
              data-saving={Boolean(pot?.saving)}
              data-chosen={chosen === l.id}
              style={{ top: `${l.top}%`, height: `${l.height}%` }}
              onClick={() => pot && onPick(l.id)}
            >
              <i style={{ transform: `scaleX(${part})` }} />
            </div>
          );
        })}
        {layers.slice(1).map((l, i) => {
          const up = layers[i];
          const near = chosen === l.id || chosen === up.id;
          return (
            <button
              key={l.id}
              type="button"
              role="slider"
              className={s.edge}
              data-near={near}
              data-held={held === l.id}
              aria-orientation="vertical"
              aria-label={`Move money between ${up.name} and ${l.name}`}
              aria-valuemin={Math.round((spent[l.id] ?? 0) / 100)}
              aria-valuemax={Math.round((l.cents + up.cents - (spent[up.id] ?? 0)) / 100)}
              aria-valuenow={Math.round(l.cents / 100)}
              aria-valuetext={`${up.name} ${euros(up.cents)}, ${l.name} ${euros(l.cents)}`}
              style={{ top: `${l.top}%` }}
              onKeyDown={keys(up.id, l.id)}
              onPointerDown={(e) => {
                if (e.button) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                start.current = { y: e.clientY, cents: l.cents };
                setHeld(l.id);
              }}
              onPointerMove={drag(up.id, l.id)}
              onPointerUp={drop}
              onPointerCancel={drop}
            />
          );
        })}
      </div>
    </div>
  );
}
