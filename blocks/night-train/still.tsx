import type { CSSProperties } from "react";
import s from "./night-train.module.css";

/** The window at a few hours, rendered by the block itself: the first moment, and all there is without WebGL. */
const views: [at: number, src: string][] = [
  [21.17, "/blocks/night-train/marrowby.webp"],
  [22.4, "/blocks/night-train/dusk.webp"],
  [23.67, "/blocks/night-train/low-tarn.webp"],
  [26.25, "/blocks/night-train/kelderwick.webp"],
  [29.83, "/blocks/night-train/saint-orla.webp"],
  [30.7, "/blocks/night-train/sunrise.webp"],
  [31.4, "/blocks/night-train/pellmouth.webp"],
];

export function Still({
  hour,
  all,
  blind,
  lamp,
}: {
  hour: number;
  all: boolean;
  blind: number;
  lamp: boolean;
}) {
  const near = views.reduce((a, b) => (Math.abs(b[0] - hour) < Math.abs(a[0] - hour) ? b : a));
  return (
    <div
      className={s.still}
      data-lamp={lamp && hour < 30.2}
      style={{ "--blind": blind } as CSSProperties}
      aria-hidden="true"
    >
      <div className={s.stillShelf} />
      <div className={s.stillPane}>
        {views
          .filter((v) => all || v === near)
          .map((v) => (
            // biome-ignore lint/performance/noImgElement: a block that works outside Next.js
            <img key={v[1]} src={v[1]} alt="" data-on={v === near} width={1200} height={796} />
          ))}
        <i />
      </div>
      <svg
        aria-hidden="true"
        className={s.stillLamp}
        viewBox="0 0 144 200"
        preserveAspectRatio="xMidYMax meet"
      >
        <path d="M70 60h4v132h-4z" />
        <path d="M42 200a30 10 0 0 1 60 0z" />
        <path
          className={s.shade}
          d="M0 73C4 44 34 26 72 26s68 18 72 47c0 5-3 6-8 6-38 3-90 3-128 0-5 0-8-1-8-6Z"
        />
      </svg>
    </div>
  );
}
