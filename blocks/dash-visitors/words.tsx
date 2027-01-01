import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./dash-visitors.module.css";
import { fmt, pages } from "./data";

/** The size the names are written in. They are scaled from here, so only transforms move. */
const BASE = 40;
const GAP = 34;
/** A first guess of how wide each name is, until the real ones are measured. */
const guess = pages.map((p) => p.length * BASE * 0.56);

type Spot = { x: number; y: number; scale: number };
/** All names in one line that is exactly as wide as the page: the more readers, the bigger. */
const inLine = (order: number[], values: number[], wide: number[], room: number): Spot[] => {
  const top = Math.max(1, ...values);
  const wish = values.map((v) => 0.3 + 0.7 * (v / top) ** 0.8);
  const free = room - GAP * (pages.length - 1);
  // No name gets smaller than a readable size. The others share what is left.
  const least = 17 / BASE;
  let k = free / wide.reduce((a, w, i) => a + w * wish[i], 0);
  for (let n = 0; n < 6; n++) {
    const small = wide.reduce((a, w, i) => a + (wish[i] * k < least ? w * least : 0), 0);
    const big = wide.reduce((a, w, i) => a + (wish[i] * k < least ? 0 : w * wish[i]), 0);
    if (big) k = (free - small) / big;
  }
  k = Math.min(k, 64 / BASE);
  const out: Spot[] = [];
  let x = 0;
  for (const i of order) {
    const scale = Math.max(least, wish[i] * k);
    out[i] = { x, y: 0, scale };
    x += wide[i] * scale + GAP;
  }
  return out;
};
const inRows = (order: number[], values: number[]): Spot[] => {
  const top = Math.max(1, ...values);
  const out: Spot[] = [];
  let y = 0;
  for (const i of order) {
    const scale = (18 + 18 * (values[i] / top)) / BASE;
    out[i] = { x: 0, y, scale };
    y += BASE * scale * 1.2 + 14;
  }
  return out;
};

export function Words({ values }: { values: number[] }) {
  const box = useRef<HTMLUListElement>(null);
  const [room, setRoom] = useState(1344);
  const [wide, setWide] = useState(guess);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      setRoom(el.clientWidth);
      setWide([...el.querySelectorAll<HTMLElement>("[data-word]")].map((w) => w.offsetWidth));
    };
    const size = new ResizeObserver(measure);
    size.observe(el);
    return () => size.disconnect();
  }, []);
  useEffect(() => {
    // The names are measured again when their own typeface has arrived.
    let here = true;
    document.fonts.ready.then(() => {
      if (here && box.current)
        setWide(
          [...box.current.querySelectorAll<HTMLElement>("[data-word]")].map((w) => w.offsetWidth),
        );
    });
    return () => {
      here = false;
    };
  }, []);

  const order = pages.map((_, i) => i).sort((a, b) => values[b] - values[a] || a - b);
  const line = room > 900;
  const spots = line ? inLine(order, values, wide, room) : inRows(order, values);
  const high = line
    ? Math.max(...spots.map((p) => p.scale)) * BASE
    : Math.max(...spots.map((p) => p.y + p.scale * BASE * 1.2)) + 8;

  return (
    <ul
      ref={box}
      className={s.words}
      data-line={line}
      style={{ "--high": `${Math.round(high)}px` } as CSSProperties}
    >
      {pages.map((name, i) => (
        <li key={name} style={{ transform: `translate(${spots[i].x}px, ${spots[i].y}px)` }}>
          <span data-word style={{ transform: `scale(${spots[i].scale})` }}>
            {name}
          </span>
          <b>{fmt(values[i])}</b>
        </li>
      ))}
    </ul>
  );
}
