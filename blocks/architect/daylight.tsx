"use client";

import { ArrowRight, Minus, Plus } from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./architect.module.css";
import { families, type Material } from "./materials";
import { buildWall, type Wall } from "./wall";

const FIRST = 7 * 60;
const LAST = 19 * 60;
const clock = (m: number) => `${Math.floor(m / 60)}.${String(m % 60).padStart(2, "0")}`;
const share = (m: number) => (m - FIRST) / (LAST - FIRST);
const all = families.flatMap((f) => f.items);

/** Pick a surface, move the sun, and collect up to four samples to be posted. */
export function Daylight() {
  const [tab, setTab] = useState(0);
  const [pick, setPick] = useState<Material>(families[0].items[0]);
  const [time, setTime] = useState(9 * 60 + 40);
  const [box, setBox] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wall = useRef<Wall | null>(null);
  const start = useRef({ pick, time });

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = buildWall(el, still);
    if (!w) return;
    wall.current = w;
    const goal = share(start.current.time);
    w.sun(still ? goal : 0.1, true);
    w.show(start.current.pick).then(() => el.setAttribute("data-ready", ""));
    // The sun comes up once, when the wall is first seen.
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        w.sun(goal);
        seen.disconnect();
      },
      { threshold: 0.35 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      w.stop();
      wall.current = null;
    };
  }, []);

  const move = (m: number) => {
    const v = Math.min(LAST, Math.max(FIRST, Math.round(m / 5) * 5));
    setTime(v);
    wall.current?.sun(share(v));
  };
  const choose = (m: Material) => {
    setPick(m);
    wall.current?.show(m);
  };
  const drag = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.type === "pointermove" && !e.buttons) return;
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    move(FIRST + ((e.clientX - r.left) / r.width) * (LAST - FIRST));
  };
  const tabKey = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const next = (tab + d + families.length) % families.length;
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };
  const inBox = box.includes(pick.id);
  const toggle = () => {
    setSent(false);
    setBox((b) => (inBox ? b.filter((i) => i !== pick.id) : [...b, pick.id].slice(-4)));
  };
  const send = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section className={s.daylight} id="daylight" aria-labelledby="daylight-title">
      <div className={s.wall}>
        {/* biome-ignore lint/performance/noImgElement: stands in when WebGL is missing */}
        <img src={`/blocks/architect/${pick.id}.webp`} alt="" width={1024} height={1024} />
        <canvas
          ref={canvas}
          role="img"
          aria-label={`${pick.name} in the light of ${clock(time)}`}
          onPointerDown={drag}
          onPointerMove={drag}
        />
      </div>

      <div className={s.controls}>
        <div className={s.daylightText}>
          <h2 id="daylight-title">
            One wall,
            <br />
            twelve hours
          </h2>
          <p>
            Choose a surface and move the sun over it. A stone that looks flat at noon can be all
            shadow by five.
          </p>
        </div>

        <div className={s.surfaces}>
          <div role="tablist" aria-label="Kind of surface" onKeyDown={tabKey}>
            {families.map((f, i) => (
              <button
                key={f.name}
                id={`tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === tab}
                aria-controls="surface-panel"
                tabIndex={i === tab ? 0 : -1}
                onClick={() => setTab(i)}
              >
                {f.name}
              </button>
            ))}
          </div>
          <div
            id="surface-panel"
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
            className={s.chips}
            key={tab}
          >
            {families[tab].items.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={m.id === pick.id}
                onClick={() => choose(m)}
              >
                {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
                <img src={`/blocks/architect/${m.id}-chip.webp`} alt="" width={240} height={240} />
                <span>{m.name}</span>
                <small>{m.note}</small>
              </button>
            ))}
          </div>
        </div>

        <div className={s.sun}>
          <label htmlFor="sun-angle">Sun, 21 March</label>
          <output htmlFor="sun-angle">{clock(time)}</output>
          <input
            id="sun-angle"
            type="range"
            min={FIRST}
            max={LAST}
            step={5}
            value={time}
            aria-valuetext={clock(time)}
            style={{ "--at": share(time) } as CSSProperties}
            onChange={(e) => move(Number(e.target.value))}
          />
          <button type="button" className={s.button} aria-pressed={inBox} onClick={toggle}>
            {inBox ? "Take out of the box" : `Add ${pick.name.toLowerCase()} to a box`}
            {inBox ? <Minus aria-hidden /> : <Plus aria-hidden />}
          </button>
          <p>Four samples, 10 by 10 cm, €12 with post.</p>
        </div>
      </div>

      {box.length > 0 && (
        <form className={s.box} onSubmit={send}>
          <p aria-live="polite">
            {sent
              ? "Your box leaves the store on Friday."
              : `In the box, ${box.length} of 4: ${box.map((i) => all.find((m) => m.id === i)?.name).join(", ")}`}
          </p>
          {!sent && (
            <>
              <input type="email" required placeholder="Your email" aria-label="Your email" />
              <button type="submit" className={s.textButton}>
                Request the box
                <ArrowRight aria-hidden />
              </button>
            </>
          )}
        </form>
      )}
    </section>
  );
}
