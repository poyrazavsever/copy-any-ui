"use client";

import { useEffect, useRef } from "react";
import type { PotShape } from "./greenhouse";
import type { PlantId } from "./grow";
import s from "./plant-shop.module.css";
import type { LiveView, Wish } from "./stage";

/** The same plant as two pictures, for browsers without WebGL and for the first moment. */
const flat: Record<PlantId, string> = {
  monstera: "/blocks/plant-shop/monstera-flat.webp",
  pothos: "/blocks/plant-shop/pothos-flat.webp",
  snake: "/blocks/plant-shop/snake-flat.webp",
  fern: "/blocks/plant-shop/fern-flat.webp",
  pilea: "/blocks/plant-shop/pilea-flat.webp",
  palm: "/blocks/plant-shop/palm-flat.webp",
  lily: "/blocks/plant-shop/lily-flat.webp",
  aloe: "/blocks/plant-shop/aloe-flat.webp",
};
const standing: Record<PlantId, string> = {
  monstera: "/blocks/plant-shop/monstera-up.webp",
  pothos: "/blocks/plant-shop/pothos-up.webp",
  snake: "/blocks/plant-shop/snake-up.webp",
  fern: "/blocks/plant-shop/fern-up.webp",
  pilea: "/blocks/plant-shop/pilea-up.webp",
  palm: "/blocks/plant-shop/palm-up.webp",
  lily: "/blocks/plant-shop/lily-up.webp",
  aloe: "/blocks/plant-shop/aloe-up.webp",
};

/** The part of the world a card shows, and the stills with it. */
export const CARD: Wish["box"] = [-1.62, 1.62, -1.36, 2.12];

type Props = {
  plant: PlantId;
  up: boolean;
  sun?: number;
  pot?: PotShape;
  glaze: string;
  wilt?: number;
  reach?: number;
  ill?: Wish["ill"];
  box?: Wish["box"];
  wait?: number;
  /** Other pictures than the plant's own two. */
  stills?: [flat: string, standing: string];
  eager?: boolean;
  className?: string;
};

const well: Wish["ill"] = [0, 0, 0, 0];

export function PlantView({
  plant,
  up,
  sun = -0.55,
  pot = "tall",
  glaze,
  wilt = 0,
  reach = 0,
  ill = well,
  box = CARD,
  wait = 0,
  stills,
  eager,
  className,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<LiveView | null>(null);
  const wish: Wish = { plant, up: up ? 1 : 0, sun, pot, glaze, wilt, reach, ill, box, wait };
  const latest = useRef(wish);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    let made = false;
    import("./stage").then(({ stage }) => {
      if (gone) return;
      const first = latest.current;
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      // It begins flat, as in the picture below it, and then gets up.
      view.current = stage.add(el, calm ? first : { ...first, up: 0 });
      made = Boolean(view.current);
      view.current?.want(latest.current, calm);
      stage.go();
    });
    return () => {
      gone = true;
      view.current = null;
      if (made) import("./stage").then(({ stage }) => stage.remove(el));
    };
  }, []);

  useEffect(() => {
    latest.current = wish;
    if (!view.current) return;
    view.current.want(wish, matchMedia("(prefers-reduced-motion: reduce)").matches);
    import("./stage").then(({ stage }) => stage.go());
  });

  const last = useRef(0);
  const [a, b] = stills ?? [flat[plant], standing[plant]];
  return (
    <div
      className={`${s.view} ${className ?? ""}`}
      style={{ aspectRatio: `${box[1] - box[0]} / ${box[3] - box[2]}` }}
      aria-hidden="true"
      onPointerMove={(e) => {
        const by = e.clientX - last.current;
        last.current = e.clientX;
        if (!view.current || Math.abs(by) > 60 || !up) return;
        view.current.touch(by * 0.05);
        import("./stage").then(({ stage }) => stage.go());
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: plain local webp */}
      <img src={a} alt="" data-shown={!up} loading={eager ? "eager" : "lazy"} />
      {/* biome-ignore lint/performance/noImgElement: plain local webp */}
      <img src={b} alt="" data-shown={up} loading="lazy" />
      <canvas ref={canvas} />
    </div>
  );
}
