import type { CSSProperties } from "react";
import { type VegId, vegOf } from "./data";
import s from "./farm-box.module.css";

/** A little heap of one vegetable. Its size comes from --cell of whatever it lies in. */
export function Heap({
  id,
  className,
  single,
}: {
  id: VegId;
  className?: string;
  single?: boolean;
}) {
  const veg = vegOf(id);
  const pieces = single
    ? [{ id: "a", x: 0, y: 0, w: veg.height > veg.width * 1.3 ? 0.6 : 0.92, turn: 0 }]
    : veg.heap;
  return (
    <span className={`${s.heap} ${className ?? ""}`} data-veg={id} aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          style={
            {
              "--x": p.x,
              "--y": p.y,
              "--w": p.w,
              "--turn": `${p.turn}deg`,
              aspectRatio: `${veg.width} / ${veg.height}`,
            } as CSSProperties
          }
        >
          {/* biome-ignore lint/performance/noImgElement: small cut-outs, copied with the block */}
          <img src={veg.shadow} alt="" className={s.shade} width={200} height={200} />
          {/* biome-ignore lint/performance/noImgElement: small cut-outs, copied with the block */}
          <img src={veg.src} alt="" width={veg.width} height={veg.height} />
        </span>
      ))}
    </span>
  );
}
