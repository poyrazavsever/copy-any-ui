import type { ReactNode } from "react";
import s from "./checkout-card.module.css";
import { type Kind, menu, type Order } from "./order";

const W = 640;
const H = 392;
const EDGE = 26;
const GAP = 12;

type Spot = { key: string; kind: Kind; r: number; x: number; y: number };

/** Sets the round things on the tray: they push each other apart until everybody has room. */
function lay(order: Order) {
  const things = menu.flatMap((m) =>
    Array.from({ length: order[m.kind] }, (_, i) => ({
      key: `${m.kind}${i}`,
      kind: m.kind,
      size: m.size,
    })),
  );
  for (let scale = 1.55; scale > 0.4; scale -= 0.06) {
    const spots: Spot[] = things.map((t, i) => {
      const [turn, far] = [i * 2.4 + 2.6, 46 * Math.sqrt(i + 0.3)];
      return {
        key: t.key,
        kind: t.kind,
        r: t.size * scale,
        x: W / 2 + Math.cos(turn) * far * 2,
        y: H / 2 + Math.sin(turn) * far * 0.95,
      };
    });
    let tight = 0;
    for (let round = 0; round < 260; round++) {
      tight = 0;
      for (const a of spots) {
        a.x += (W / 2 - a.x) * 0.004;
        for (const b of spots) {
          if (a === b) continue;
          const [dx, dy] = [b.x - a.x, b.y - a.y];
          const far = Math.hypot(dx, dy) || 1;
          const miss = a.r + b.r + GAP - far;
          if (miss <= 0) continue;
          tight = Math.max(tight, miss);
          const push = miss / far / 4;
          a.x -= dx * push;
          a.y -= dy * push;
          b.x += dx * push;
          b.y += dy * push;
        }
        a.x = Math.max(EDGE + a.r, Math.min(W - EDGE - a.r, a.x));
        a.y = Math.max(EDGE + a.r, Math.min(H - EDGE - a.r, a.y));
      }
    }
    const biggest = Math.max(0, ...spots.map((p) => p.r));
    if (tight < 3 && biggest * 2 + EDGE * 2 <= H) {
      const middle = (low: number[], high: number[]) => (Math.min(...low) + Math.max(...high)) / 2;
      const x = spots.length
        ? middle(
            spots.map((p) => p.x - p.r),
            spots.map((p) => p.x + p.r),
          )
        : 0;
      const y = spots.length
        ? middle(
            spots.map((p) => p.y - p.r),
            spots.map((p) => p.y + p.r),
          )
        : 0;
      return spots.map((p) => ({ ...p, x: p.x + W / 2 - x, y: p.y + H / 2 - 4 - y }));
    }
  }
  return [];
}

/* Everything is seen from straight above and drawn around 0,0 at the size on the menu. */
const drawings: Record<Kind, ReactNode> = {
  white: (
    <>
      <circle r="62" cx="4" cy="8" fill="#0a2a20" opacity="0.35" />
      <circle r="62" fill="#fff8ea" />
      <circle r="55" fill="none" stroke="#e9dcc2" strokeWidth="2" />
      <path d="M26-26 45-45" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
      <path
        d="M26-26 45-45"
        stroke="#d9c9a9"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.6"
        transform="translate(3 5)"
      />
      <circle r="40" cx="2" cy="4" fill="#cdbb97" opacity="0.7" />
      <circle r="39" fill="#fff" />
      <circle r="33" fill="#8a4a22" />
      <circle r="33" fill="none" stroke="#6b3516" strokeWidth="3" />
      <g fill="#fbe9cb">
        <path d="M0 25C-20 12-25-3-14-12-7-17-1-12 0-6 1-12 7-17 14-12 25-3 20 12 0 25Z" />
      </g>
      <path d="M0 18C-12 9-15-1-9-6-4-9-1-5 0-1 1-5 4-9 9-6 15-1 12 9 0 18Z" fill="#b87840" />
      <path d="M0 11C-6 6-7 0-4-2-2-3 0-1 0 2 0-1 2-3 4-2 7 0 6 6 0 11Z" fill="#fbe9cb" />
    </>
  ),
  bun: (
    <>
      <circle r="55" cx="4" cy="8" fill="#0a2a20" opacity="0.35" />
      <circle r="55" fill="#e4532f" />
      <circle r="47" fill="none" stroke="#c23f1f" strokeWidth="2" />
      <path
        d="M0-41C15-46 31-36 34-22 45-13 45 8 34 17 31 34 14 43 0 38-15 45-33 34-34 19-46 9-44-13-33-21-30-36-14-46 0-41Z"
        fill="#c98536"
      />
      <g fill="none" stroke="#8c4f17" strokeWidth="5" strokeLinecap="round">
        <path d="M-29 14C-34-8-18-29 4-28 24-27 33-9 27 9 21 24 2 29-10 20-20 12-19-5-7-12 4-17 15-8 12 2 10 9 2 10-1 5" />
      </g>
      <g fill="none" stroke="#edb765" strokeWidth="4" strokeLinecap="round">
        <path d="M-34 2C-33-20-13-35 8-33M33-6C34 10 26 26 9 32M-15 8C-18-3-9-14 1-12" />
      </g>
      <g fill="#fffaf0">
        {[
          [-22, -20],
          [-6, -34],
          [17, -25],
          [31, -4],
          [22, 20],
          [2, 25],
          [-19, 27],
          [-34, 5],
          [-10, -3],
          [6, -9],
          [10, 9],
        ].map(([x, y]) => (
          <rect
            key={`${x}${y}`}
            x={x}
            y={y}
            width="5"
            height="5"
            rx="1.4"
            transform={`rotate(${x * 7} ${x} ${y})`}
          />
        ))}
      </g>
    </>
  ),
  juice: (
    <>
      <circle r="42" cx="4" cy="8" fill="#0a2a20" opacity="0.35" />
      <circle r="42" fill="#ffffff" opacity="0.55" />
      <circle r="36" fill="#d1321f" />
      <path
        d="M-31-18A36 36 0 0 1 18-31"
        fill="none"
        stroke="#f2704f"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect
        x="-24"
        y="2"
        width="21"
        height="21"
        rx="5"
        fill="#ffd9c7"
        opacity="0.5"
        transform="rotate(-18 -14 12)"
      />
      <g transform="translate(17 -14)">
        <circle r="23" fill="#f08a1d" />
        <circle r="19.5" fill="#fff1d6" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path
            key={a}
            d="M0-2.4 7.6-15.4Q0-19.4-7.6-15.4Z"
            fill="#e8452c"
            transform={`rotate(${a})`}
          />
        ))}
      </g>
    </>
  ),
};

/** The order as it would stand on the counter. */
export function Tray({ order }: { order: Order }) {
  const spots = lay(order);
  return (
    <svg className={s.tray} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Your order on a tray">
      <rect y="8" width={W} height={H - 8} rx="46" fill="#0c3a2b" />
      <rect width={W} height={H - 8} rx="46" fill="#1f6a50" />
      <rect x="13" y="13" width={W - 26} height={H - 34} rx="34" fill="#185741" />
      {spots.map((p) => (
        <g
          key={p.key}
          className={s.thing}
          style={{
            transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${(p.r / (menu.find((m) => m.kind === p.kind)?.size ?? 1)).toFixed(2)})`,
          }}
        >
          <g className={s.landing}>{drawings[p.kind]}</g>
        </g>
      ))}
    </svg>
  );
}
