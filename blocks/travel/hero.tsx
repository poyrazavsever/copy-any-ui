"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import {
  type CSSProperties,
  type MouseEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { goTo, usePlan } from "./plan-context";
import s from "./travel.module.css";
import { trip } from "./trips";

const links = [
  ["Journeys", "journeys"],
  ["Guides", "guides"],
  ["A day out", "day"],
];

type Box = { x: number; y: number; w: number; h: number };
type Layer = { key: number; id: string; from?: Box };

const EASE = "cubic-bezier(0.55, 0, 0.12, 1)";

/** Where object-fit: cover puts a picture inside a box. */
const cover = (b: Box, [iw, ih]: [number, number]) => {
  const k = Math.max(b.w / iw, b.h / ih);
  return { x: b.x + (b.w - iw * k) / 2, y: b.y + (b.h - ih * k) / 2, w: iw * k };
};

/** One landscape. When it has a starting box it opens from that card to the whole hero. */
function Landscape({ layer, onDone }: { layer: Layer; onDone: (key: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const done = useRef(onDone);
  const t = trip(layer.id);

  useLayoutEffect(() => {
    const { from, key } = layer;
    if (!from || !box.current || !img.current) return;
    const w = box.current.offsetWidth;
    const h = box.current.offsetHeight;
    const a = cover(from, t.size);
    const b = cover({ x: 0, y: 0, w, h }, t.size);
    const k = a.w / b.w;
    const opts = { duration: 1000, easing: EASE };
    const open = box.current.animate(
      {
        clipPath: [
          `inset(${from.y}px ${w - from.x - from.w}px ${h - from.y - from.h}px ${from.x}px round 18px)`,
          "inset(0px 0px 0px 0px round 28px)",
        ],
      },
      opts,
    );
    const zoom = img.current.animate(
      { transform: [`translate(${a.x - b.x * k}px, ${a.y - b.y * k}px) scale(${k})`, "none"] },
      opts,
    );
    open.onfinish = () => done.current(key);
    return () => {
      open.cancel();
      zoom.cancel();
    };
  }, [layer, t.size]);

  return (
    <div className={s.landscape} ref={box}>
      {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
      <img
        ref={img}
        src={`/blocks/travel/${t.id}.webp`}
        alt={t.alt}
        width={t.size[0]}
        height={t.size[1]}
        fetchPriority="high"
      />
    </div>
  );
}

export function Hero() {
  const [layers, setLayers] = useState<Layer[]>([{ key: 0, id: "skye" }]);
  const [fan, setFan] = useState(["cabins", "red", "fells", "cliffs", "tarn"]);
  const [open, setOpen] = useState(false);
  const { choose } = usePlan();
  const hero = useRef<HTMLElement>(null);
  const top = layers[layers.length - 1];
  const now = trip(top.id);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);

  const pick = (id: string, e: MouseEvent<HTMLButtonElement>) => {
    const root = hero.current?.getBoundingClientRect();
    if (!root) return;
    const r = e.currentTarget.getBoundingClientRect();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next: Layer = { key: top.key + 1, id };
    if (!still) next.from = { x: r.left - root.left, y: r.top - root.top, w: r.width, h: r.height };
    setLayers((l) => (still ? [next] : [...l, next]));
    // The rest close up around the gap, and the old landscape is dealt in at the far end.
    const at = fan.indexOf(id);
    const rest = fan.filter((f) => f !== id);
    setFan(at < 2 ? [...rest, top.id] : [top.id, ...rest]);
  };

  return (
    <div className={s.stage} id="top">
      <section className={s.hero} ref={hero} aria-label="Lonnen">
        <div className={s.layers}>
          {layers.map((l) => (
            <Landscape
              key={l.key}
              layer={l}
              onDone={(key) => setLayers((a) => a.filter((x) => x.key >= key))}
            />
          ))}
        </div>

        <header className={s.header}>
          <a className={s.logo} href="#top">
            <svg viewBox="0 0 34 22" aria-hidden>
              <path d="M2 20 12 5l6 8 4-5 10 12" />
              <path d="M15 20c-3-4 5-4 2-8" />
            </svg>
            Lonnen
          </a>
          <nav id="lonnen-nav" className={s.nav} data-open={open} aria-label="Main">
            {links.map(([name, id]) => (
              <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
                {name}
              </a>
            ))}
          </nav>
          <a className={`${s.button} ${s.headerCta}`} href="#plan">
            Plan a trip
          </a>
          <button
            type="button"
            className={s.menu}
            aria-expanded={open}
            aria-controls="lonnen-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </header>

        <div className={s.heroText}>
          <h1>
            Take the road
            <br />
            nobody widened
          </h1>
          <p key={now.id} aria-live="polite">
            {now.line}
          </p>
          <div>
            <button
              type="button"
              className={s.button}
              onClick={() => {
                choose(now.id);
                goTo("plan");
              }}
            >
              Take a seat
              <ArrowRight aria-hidden />
            </button>
            <a className={s.underline} href="#journeys">
              All journeys
            </a>
          </div>
        </div>
      </section>

      <ul className={s.fan} aria-label="Pick a landscape">
        {fan.map((id, i) => {
          const t = trip(id);
          return (
            <li key={id} style={{ "--slot": i - 2, "--far": Math.abs(i - 2) } as CSSProperties}>
              <button
                type="button"
                onClick={(e) => pick(id, e)}
                aria-label={`${t.name}, ${t.kind}`}
              >
                {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
                <img
                  src={`/blocks/travel/${id}.webp`}
                  alt=""
                  width={t.size[0]}
                  height={t.size[1]}
                  draggable={false}
                />
                <span>{t.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
