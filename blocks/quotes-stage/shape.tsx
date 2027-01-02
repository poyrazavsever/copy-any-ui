import type { ShapeName } from "./customers";
import s from "./quotes-stage.module.css";

const paths: Record<ShapeName, string> = {
  circle: "M28 1a27 27 0 1 1 0 54a27 27 0 1 1 0-54z",
  arch: "M3 55V26a25 25 0 0 1 50 0v29z",
  leaf: "M2 2h27a25 25 0 0 1 25 25v27H27A25 25 0 0 1 2 29z",
  clover:
    "M16 16h24v24h-24zM16 2a14 14 0 1 1 0 28a14 14 0 1 1 0-28zM40 2a14 14 0 1 1 0 28a14 14 0 1 1 0-28zM16 26a14 14 0 1 1 0 28a14 14 0 1 1 0-28zM40 26a14 14 0 1 1 0 28a14 14 0 1 1 0-28z",
  drop: "M28 2h26v26a26 26 0 1 1-26-26z",
};

/** A customer's initials in a simple shape of their own. */
export function Shape({ name, initials }: { name: ShapeName; initials: string }) {
  return (
    <svg className={s.shape} viewBox="0 0 56 56" aria-hidden="true">
      <path d={paths[name]} />
      <text x="28" y={name === "arch" ? 36 : 34.5} textAnchor="middle">
        {initials}
      </text>
    </svg>
  );
}
