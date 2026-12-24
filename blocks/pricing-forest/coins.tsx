import type { CSSProperties } from "react";
import s from "./pricing-forest.module.css";

// Hand-stacked: nobody lines coins up perfectly.
const nudge = [0, 1.4, -0.8, 0.6, -1.6, 1, -0.3, 1.8, -1.1, 0.4, -0.6, 1.2, -1.8, 0.2];

/** A pile that can hold `room` coins and shows `count`. Coins fall in and lift out, and the label rides on top. */
export function Pile({
  count,
  room,
  kind,
  amount,
  label,
}: {
  count: number;
  room: number;
  kind: "keep" | "cost";
  amount: string;
  label: string;
}) {
  return (
    <div className={s.pile} data-kind={kind} style={{ "--count": count } as CSSProperties}>
      <p className={s.pileLabel}>
        <strong>{amount}</strong>
        <span>{label}</span>
      </p>
      <div className={s.coins} aria-hidden="true">
        {Array.from({ length: room }, (_, i) => i).map((i) => (
          <span
            key={i}
            className={s.coin}
            data-on={i < count || undefined}
            style={
              {
                "--i": i,
                "--nudge": `${nudge[i % nudge.length]}px`,
                "--lag": i % 7,
              } as CSSProperties
            }
          >
            <i />
          </span>
        ))}
      </div>
    </div>
  );
}
