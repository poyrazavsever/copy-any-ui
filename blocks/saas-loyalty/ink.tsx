import { Coffee, Croissant, Scissors } from "lucide-react";
import type { CSSProperties } from "react";
import s from "./saas-loyalty.module.css";

export const ICONS = { coffee: Coffee, haircut: Scissors, croissant: Croissant };
export type Trade = keyof typeof ICONS;

/** A disc whose edge wanders a little, the way ink does on card. */
function blot(radius: number, waves: [count: number, size: number, turn: number][]) {
  const points = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const r = waves.reduce((sum, [n, size, turn]) => sum + size * Math.sin(n * a + turn), radius);
    return `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

const PRESSED = blot(43.5, [
  [3, 0.5, 1],
  [11, 0.35, 2],
]);
const SPREAD = blot(44.4, [
  [2, 0.9, 0.6],
  [5, 0.45, 2.2],
  [9, 0.3, 4],
  [17, 0.2, 1],
]);

/** The two ink shapes and the dry spots, drawn once and used by every stamp on the page. */
export function InkShapes() {
  return (
    <svg className={s.shapes} aria-hidden="true">
      <symbol id="thump-pressed" viewBox="0 0 100 100" overflow="visible">
        <path d={PRESSED} />
      </symbol>
      <symbol id="thump-spread" viewBox="0 0 100 100" overflow="visible">
        <path d={SPREAD} />
      </symbol>
      <symbol id="thump-dry" viewBox="0 0 100 100" overflow="visible">
        <path d="M17 36q2-6 6-10l1 1q-4 4-6 9zM80 70q-3 6-8 9l-.6-1q4-3 7-8z" />
        <circle cx="21" cy="62" r="1.3" />
        <circle cx="25" cy="69" r=".8" />
        <circle cx="74" cy="22" r="1.1" />
        <circle cx="68" cy="17" r=".7" />
        <circle cx="54" cy="86" r="1" />
      </symbol>
    </svg>
  );
}

const TILT = [-7, 5, -3, 9, -5, 3, -9, 6, -4, 7, -6, 4];

export function Ink({ n, trade, fresh }: { n: number; trade: Trade; fresh?: boolean }) {
  const Icon = ICONS[trade];
  const around = (n * 67) % 360;
  return (
    <svg
      className={s.ink}
      viewBox="0 0 100 100"
      data-fresh={fresh || undefined}
      style={{ "--tilt": `${TILT[n % TILT.length]}deg` } as CSSProperties}
      aria-hidden="true"
    >
      <g className={s.spread}>
        <use href="#thump-spread" transform={`rotate(${around} 50 50)`} />
      </g>
      <use href="#thump-pressed" />
      <g className={s.dry}>
        <use href="#thump-dry" transform={`rotate(${around} 50 50)`} />
        <Icon x={27} y={27} width={46} height={46} strokeWidth={2.3} />
      </g>
    </svg>
  );
}
