"use client";

import { type CSSProperties, useState } from "react";
import { type PlayState, useTween } from "./play-in-view";

/**
 * Unit charts: one mark per unit, so a share is something you can count.
 *
 * `Waffle` lays a 10×10 grid where each square is one percent; the squares pop in along a
 * diagonal wave. `Pictogram` draws a row of people, one per person counted; when the data
 * changes (a "before" and an "after"), the figures repaint one after another, so you watch
 * the shares move. Both carry a legend with the counts, and pointing at a legend row fades
 * every other group back.
 */
const css = `
@keyframes drape-unit-pop { from { opacity: 0; transform: scale(0.3); } }
@keyframes drape-unit-rise { from { opacity: 0; transform: translateY(8px); } }
.drape-unit [data-u] { transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), color 260ms var(--dui-ease-out, ease-out), background-color 260ms var(--dui-ease-out, ease-out);
  transition-delay: 0ms, var(--recolor, 0ms), var(--recolor, 0ms); }
.drape-unit[data-active] [data-u]:not([data-on]) { opacity: 0.16; }
.drape-unit[data-viz="pending"] [data-u] { opacity: 0; }
.drape-unit[data-viz="play"] [data-u="cell"] { animation: drape-unit-pop var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)) var(--delay) both; }
.drape-unit[data-viz="play"] [data-u="person"] { animation: drape-unit-rise var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) var(--delay) both; }
@media (prefers-reduced-motion: reduce) { .drape-unit * { animation: none !important; transition-duration: 0ms !important; transition-delay: 0ms !important; } }
`;

export interface UnitGroup {
  label: string;
  /** How many units belong to this group. */
  value: number;
  /** Any CSS colour. */
  color: string;
}

function Style() {
  return (
    <style href="drapeui-unit-chart" precedence="drapeui">
      {css}
    </style>
  );
}

/** Which group each unit belongs to, in order; null for units past the last group. */
function assign(groups: UnitGroup[], total: number) {
  const out: (number | null)[] = [];
  groups.forEach((g, gi) => {
    for (let k = 0; k < g.value && out.length < total; k++) out.push(gi);
  });
  while (out.length < total) out.push(null);
  return out;
}

function LegendRow({
  group,
  on,
  onActive,
  suffix,
  snap,
}: {
  group: UnitGroup;
  on: boolean;
  onActive: (on: boolean) => void;
  suffix: string;
  snap: boolean;
}) {
  const n = useTween(group.value, { duration: 700, snap });
  return (
    <li>
      <button
        type="button"
        aria-pressed={on}
        onPointerEnter={(e) => e.pointerType === "mouse" && onActive(true)}
        onFocus={() => onActive(true)}
        onBlur={() => onActive(false)}
        onClick={() => onActive(!on)}
        className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          aria-hidden
          className="size-2.5 shrink-0 rounded-sm"
          style={{ background: group.color }}
        />
        <span className="min-w-0 flex-1 truncate">{group.label}</span>
        <span className="tabular-nums text-muted-foreground">
          {Math.round(n)}
          {suffix}
        </span>
      </button>
    </li>
  );
}

interface WaffleProps {
  groups: UnitGroup[];
  state?: PlayState;
}

export function Waffle({ groups, state = "idle" }: WaffleProps) {
  const [active, setActive] = useState<number | null>(null);
  const cells = assign(groups, 100);
  return (
    <div
      className="drape-unit grid items-center gap-6 sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]"
      data-viz={state}
      data-active={active === null ? undefined : ""}
      onPointerLeave={() => setActive(null)}
    >
      <Style />
      <div className="mx-auto grid w-full max-w-68 grid-cols-10 gap-[3px]" aria-hidden>
        {cells.map((g, i) => {
          const row = Math.floor(i / 10);
          const col = i % 10;
          return (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: cells are positions, fixed in number
              key={i}
              data-u="cell"
              data-on={g !== null && g === active ? "" : undefined}
              className="aspect-square rounded-[3px] bg-muted"
              style={
                {
                  "--delay": `${(row + col) * 34}ms`,
                  backgroundColor: g === null ? undefined : groups[g]?.color,
                } as CSSProperties
              }
            />
          );
        })}
      </div>
      <ul className="grid min-w-0 gap-0.5">
        {groups.map((g, i) => (
          <LegendRow
            key={g.label}
            group={g}
            on={active === i}
            onActive={(on) => setActive(on ? i : null)}
            suffix="%"
            snap={state === "pending"}
          />
        ))}
      </ul>
    </div>
  );
}

interface PictogramProps {
  groups: UnitGroup[];
  /** How many figures in all; any left over after the groups are drawn muted. */
  total: number;
  state?: PlayState;
}

function Person() {
  return (
    <svg viewBox="0 0 24 24" className="size-full" fill="currentColor" aria-hidden>
      <circle cx="12" cy="6.5" r="4" />
      <path d="M4 22v-3.5A5.5 5.5 0 0 1 9.5 13h5a5.5 5.5 0 0 1 5.5 5.5V22z" />
    </svg>
  );
}

export function Pictogram({ groups, total, state = "idle" }: PictogramProps) {
  const [active, setActive] = useState<number | null>(null);
  const people = assign(groups, total);
  return (
    <div
      className="drape-unit grid gap-5"
      data-viz={state}
      data-active={active === null ? undefined : ""}
      onPointerLeave={() => setActive(null)}
    >
      <Style />
      <div className="grid grid-cols-10 gap-x-1 gap-y-2 sm:gap-x-2" aria-hidden>
        {people.map((g, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: one figure per position
            key={i}
            data-u="person"
            data-on={g !== null && g === active ? "" : undefined}
            className="mx-auto block aspect-[4/5] w-full max-w-8 text-muted-foreground/25"
            style={
              {
                "--delay": `${i * 22}ms`,
                "--recolor": `${i * 18}ms`,
                color: g === null ? undefined : groups[g]?.color,
              } as CSSProperties
            }
          >
            <Person />
          </span>
        ))}
      </div>
      <ul className="grid min-w-0 grid-cols-2 gap-0.5 sm:grid-cols-4">
        {groups.map((g, i) => (
          <LegendRow
            key={g.label}
            group={g}
            on={active === i}
            onActive={(on) => setActive(on ? i : null)}
            suffix=""
            snap={state === "pending"}
          />
        ))}
      </ul>
    </div>
  );
}
