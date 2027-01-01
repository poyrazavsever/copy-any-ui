import type { CSSProperties } from "react";
import s from "./dash-proofs.module.css";
import type { Picture } from "./data";

/** One frame in its true ratio. It fills the width it gets. */
export function Photo({ picture, still = false }: { picture: Picture; still?: boolean }) {
  const [x, y, w, h] = picture.cut;
  return (
    <span className={s.photo} style={{ "--ratio": picture.ratio } as CSSProperties}>
      {/* biome-ignore lint/performance/noImgElement: plain pictures travel with the block */}
      <img
        src={picture.file.src}
        alt={still ? "" : picture.title}
        draggable={false}
        style={{
          width: `${100 / w}%`,
          height: `${100 / h}%`,
          left: `${(-100 * x) / w}%`,
          top: `${(-100 * y) / h}%`,
        }}
      />
    </span>
  );
}
