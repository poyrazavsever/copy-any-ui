"use client";

import {
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

/**
 * Rows that leave and arrive without making the table jump, for filters, search and deletes.
 * `usePresence` keeps a row that left the list rendered, in its old place, long enough for it
 * to fold away; new rows are marked as entering. `PresenceRow` does the motion: a leaving row
 * fades and its height closes (grid rows 1fr to 0fr), so the rows under it glide up; an
 * entering row opens from nothing and fades in. Leaving rows are `inert` and hidden from
 * screen readers. The row itself is the grid (a `tr` works), and its cells are what fold, so
 * keep fixed heights and padding on an element inside each cell, not on the cell. With
 * reduced motion rows appear and disappear at once.
 */
const css = `
@keyframes drape-presence-in { from { grid-template-rows: 0fr; opacity: 0; } }
.drape-presence { display: grid; grid-template-rows: 1fr;
  transition: grid-template-rows var(--presence-ms) var(--dui-ease-in-out, cubic-bezier(0.65, 0, 0.35, 1)),
    opacity calc(var(--presence-ms) * 0.6) var(--dui-ease-out, ease-out); }
/* Each cell may shrink to nothing; clipping only the height keeps focus rings and tints visible. */
.drape-presence > * { min-height: 0; overflow-x: visible; overflow-y: clip; }
.drape-presence[data-state="enter"] { animation: drape-presence-in var(--presence-ms) var(--dui-ease-in-out, cubic-bezier(0.65, 0, 0.35, 1)) both; }
.drape-presence[data-state="leave"] { grid-template-rows: 0fr; opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .drape-presence { transition: none; }
  .drape-presence[data-state="enter"] { animation: none; }
}
`;

export type PresenceState = "enter" | "idle" | "leave";
export interface Presence<T> {
  item: T;
  key: string;
  state: PresenceState;
}

/**
 * The rows to render for `items`, including ones on their way out. `duration` should match
 * the CSS (the `--presence-ms` it sets on each row, 360ms by default).
 */
export function usePresence<T>(
  items: T[],
  getKey: (item: T) => string,
  duration = 360,
): Presence<T>[] {
  const [rendered, setRendered] = useState<Presence<T>[]>(() =>
    items.map((item) => ({ item, key: getKey(item), state: "idle" })),
  );
  const latest = useRef({ items, getKey });
  latest.current = { items, getKey };
  const signature = items.map(getKey).join("\u0000");

  // biome-ignore lint/correctness/useExhaustiveDependencies: the signature stands for the list
  useEffect(() => {
    const { items: next, getKey: keyOf } = latest.current;
    setRendered((prev) => {
      const nextKeys = new Set(next.map(keyOf));
      const prevKeys = new Set(prev.filter((p) => p.state !== "leave").map((p) => p.key));
      const out: Presence<T>[] = [];
      const done = new Set<string>();
      let i = 0;
      const take = (until?: string) => {
        while (i < next.length) {
          const item = next[i++];
          const key = keyOf(item);
          if (done.has(key)) continue;
          done.add(key);
          const state = prevKeys.has(key) ? "idle" : "enter";
          out.push({ item, key, state });
          if (key === until) return;
        }
      };
      for (const p of prev) {
        if (nextKeys.has(p.key)) {
          if (!done.has(p.key)) take(p.key);
        } else if (!done.has(p.key)) {
          done.add(p.key);
          out.push({ ...p, state: "leave" });
        }
      }
      take();
      return out;
    });
    const t = setTimeout(() => {
      setRendered((prev) =>
        prev.some((p) => p.state !== "idle")
          ? prev.filter((p) => p.state !== "leave").map((p) => ({ ...p, state: "idle" }))
          : prev,
      );
    }, duration + 40);
    return () => clearTimeout(t);
  }, [signature, duration]);

  // Data for rows that stay may have changed (an edited name), so read it fresh.
  const byKey = new Map(items.map((item) => [getKey(item), item]));
  return rendered.map((p) => {
    const fresh = byKey.get(p.key);
    return fresh && p.state !== "leave" ? { ...p, item: fresh } : p;
  });
}

interface PresenceRowProps extends Omit<HTMLAttributes<HTMLElement>, "className" | "children"> {
  state: PresenceState;
  /** The cells. Give the row its columns, borders and side padding through `className`. */
  children: ReactNode;
  /** The element to render: a table row, a list item or a div. */
  as?: "tr" | "li" | "div";
  duration?: number;
  className?: string;
}

export function PresenceRow({
  state,
  children,
  as: Tag = "div",
  duration = 360,
  className = "",
  style,
  ...rest
}: PresenceRowProps) {
  return (
    <Tag
      {...rest}
      className={`drape-presence ${className}`}
      data-state={state}
      inert={state === "leave"}
      aria-hidden={state === "leave" || undefined}
      style={{ ...style, "--presence-ms": `${duration}ms` } as CSSProperties}
    >
      <style href="drapeui-presence-rows" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
