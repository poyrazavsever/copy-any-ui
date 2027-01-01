import type { CSSProperties } from "react";
import s from "./compare-laptops.module.css";
import type { Laptop } from "./data";

/** An open laptop from the front, drawn in millimetres. Lid height is the depth of the machine. */
export function Machine({ laptop: l }: { laptop: Laptop }) {
  const [a, b, c] = l.look.wall;
  // 16 by 10, from the diagonal.
  const w = (l.screen * 25.4 * 16) / Math.hypot(16, 10);
  const h = (w * 10) / 16;
  const x = (l.width - w) / 2;
  const y = Math.min(x + 1, (l.depth - h) / 2);
  const tall = l.depth + l.thick;
  return (
    <svg
      className={s.machine}
      style={{ "--w": l.width, "--h": tall } as CSSProperties}
      viewBox={`0 0 ${l.width} ${tall}`}
      role="img"
      aria-label={`${l.name}, ${l.width} by ${l.depth} by ${l.thick} millimetres, drawn to scale`}
    >
      <path
        fill={l.look.edge}
        d={`M9 0H${l.width - 9}a9 9 0 0 1 9 9V${l.depth}H0V9a9 9 0 0 1 9-9z`}
      />
      <svg
        x={x}
        y={y}
        width={w}
        height={h}
        viewBox="0 0 160 100"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <path fill={a} d="M0 0h160v100H0z" />
        <path fill={b} d="M160 0v62L62 100H0z" />
        <path fill={c} d="M160 62v38H62z" />
      </svg>
      <path
        fill={l.look.body}
        d={`M0 ${l.depth}H${l.width}V${tall - 7}q0 7 -11 7H11q-11 0 -11 -7z`}
      />
      <path fill={l.look.edge} d={`M${l.width / 2 - 32} ${l.depth}h64q0 5 -6 5h-52q-6 0 -6 -5z`} />
    </svg>
  );
}
