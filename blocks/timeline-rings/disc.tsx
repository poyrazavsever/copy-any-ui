import { type CSSProperties, memo, type ReactNode } from "react";
import s from "./timeline-rings.module.css";
import { arc, bark, char, cracks, half, outline, rays, turn } from "./wood";
import { indexOf, orders } from "./years";

const count = orders.length;
const box = `${-half} ${-half} ${half * 2} ${half * 2}`;
/** Larch keeps a red heart; the last dozen years are pale sapwood. */
const pale = (i: number) => Math.round(Math.min(1, Math.max(0, (i - count + 17) / 8)) * 100) / 100;
const floodAt = indexOf(2007) * turn;

/** From the bark inwards, so that every younger ring covers the middle of the older one. */
const rings = Array.from({ length: count }, (_, k) => count - 1 - k);

/** The slice itself. It is painted once and only turned afterwards. */
export const Disc = memo(function Disc() {
  return (
    <svg className={s.disc} viewBox={box} aria-hidden="true">
      <path className={s.bark} d={bark} />
      <path className={s.bast} d={outline(count - 1, 7)} />
      {rings.map((i) => (
        <g key={i} style={{ "--k": pale(i) } as CSSProperties}>
          <path id={`ring-${i}`} className={s.ring} d={outline(i)} />
          <use className={s.summer} href={`#ring-${i}`} />
        </g>
      ))}
      <path className={s.silt} d={arc(indexOf(2007), floodAt - 168, floodAt + 168)} />
      <path className={s.rays} d={rays} />
      <path className={s.crack} d={cracks} />
      <path className={s.char} d={char} />
      <circle className={s.pith} r="3.4" />
    </svg>
  );
});

export const Layer = ({ className, children }: { className?: string; children: ReactNode }) => (
  <svg className={className} viewBox={box} aria-hidden="true">
    {children}
  </svg>
);
