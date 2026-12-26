"use client";

import { ArrowRight, Download } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { hues, MIRRORS, type Mirrors } from "./glass";
import s from "./kaleido-hero.module.css";
import type { Tube } from "./tube";

/** Renders of the same box of glass, for the first moment and for browsers without WebGL. */
const stills: Record<Mirrors, string> = {
  3: "/blocks/kaleido-hero/three.webp",
  5: "/blocks/kaleido-hero/five.webp",
  6: "/blocks/kaleido-hero/six.webp",
};
/** The leading colour of the stills. */
const PINK = 3;
const words: Record<Mirrors, string> = { 3: "Three", 5: "Five", 6: "Six" };
const spoken = ["vermilion", "turquoise", "saffron", "pink", "deep blue"];

/** Colours of the glass come from the style sheet, as light. */
function read(el: Element): [number, number, number][] {
  const style = getComputedStyle(el);
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  return hues.map((hue) => {
    if (!probe) return [1, 1, 1];
    probe.fillStyle = style.getPropertyValue(`--glass-${hue}`).trim();
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
    const light = (v: number) => (v / 255) ** 2.2;
    return [light(r), light(g), light(b)];
  });
}

export function Kaleido({ title, children }: { title: ReactNode; children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const tube = useRef<Tube | null>(null);
  const greet = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [live, setLive] = useState(false);
  const [mirrors, setMirrors] = useState<Mirrors>(6);
  const chosen = useRef<Mirrors>(6);
  const [hue, setHue] = useState(PINK);
  const [turn, setTurn] = useState(0);
  const [saved, setSaved] = useState(false);
  const hand = useRef<{ last: number; by: number } | null>(null);

  useEffect(() => {
    const view = canvas.current;
    const band = ring.current;
    if (!view || !band) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let gone = false;
    const begin = async () => {
      const { Tube } = await import("./tube");
      if (gone) return;
      tube.current?.close();
      tube.current = null;
      try {
        setHue(PINK);
        tube.current = new Tube({
          canvas: view,
          mirrors: chosen.current,
          main: PINK,
          calm: still.matches,
          colors: read(view),
          onTurn: (to) => {
            band.style.rotate = `${-to}rad`;
          },
          onLook: setHue,
          onLost: () => {
            tube.current?.close();
            tube.current = null;
            setLive(false);
          },
          onReady: () => {
            setLive(true);
            // One slow turn by itself, to show that it can.
            if (!still.matches) greet.current = setTimeout(() => tube.current?.nudge(50), 900);
          },
        });
      } catch {
        // No WebGL: the still pictures stay, and turn as they are.
        tube.current = null;
      }
    };
    begin();
    still.addEventListener("change", begin);
    return () => {
      gone = true;
      clearTimeout(greet.current);
      still.removeEventListener("change", begin);
      tube.current?.close();
      tube.current = null;
    };
  }, []);

  const angle = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return Math.atan2(box.top + box.height / 2 - e.clientY, e.clientX - box.left - box.width / 2);
  };
  const flat = (by: number) => {
    // Without WebGL the ring turns the picture itself.
    if (tube.current || !ring.current) return;
    ring.current.style.rotate = `${-by}rad`;
    ring.current.parentElement?.style.setProperty("--flat", `${-by}rad`);
  };
  const base = useRef(0);
  const down = (e: PointerEvent<HTMLElement>) => {
    if (e.button) return;
    clearTimeout(greet.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    hand.current = { last: angle(e), by: 0 };
    tube.current?.hold();
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const held = hand.current;
    if (!held) return;
    const now = angle(e);
    let step = now - held.last;
    if (step > Math.PI) step -= 2 * Math.PI;
    if (step < -Math.PI) step += 2 * Math.PI;
    held.last = now;
    held.by += step;
    tube.current?.pull(held.by);
    flat(base.current + held.by);
  };
  const up = () => {
    const held = hand.current;
    if (!held) return;
    hand.current = null;
    base.current += held.by;
    tube.current?.release(held.by);
    setTurn((t) => t + (held.by * 180) / Math.PI);
  };
  const by = (degrees: number) => {
    clearTimeout(greet.current);
    base.current += (degrees * Math.PI) / 180;
    tube.current?.nudge(degrees);
    flat(base.current);
    setTurn((t) => t + degrees);
  };
  const keys = (e: KeyboardEvent) => {
    const step = {
      ArrowRight: -15,
      ArrowDown: -15,
      ArrowLeft: 15,
      ArrowUp: 15,
      PageUp: 60,
      PageDown: -60,
    }[e.key];
    if (!step) return;
    e.preventDefault();
    by(step);
  };

  const save = async () => {
    const file = await tube.current?.picture();
    const link = document.createElement("a");
    link.href = file ? URL.createObjectURL(file) : stills[mirrors];
    link.download = file ? "ostrey-light-week.png" : "ostrey-light-week.webp";
    link.click();
    if (file) setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const degrees = ((Math.round(turn) % 360) + 360) % 360;

  return (
    <div className={s.hero} data-hue={hues[hue]}>
      <div
        className={s.disc}
        role="slider"
        tabIndex={0}
        aria-label="Turn the kaleidoscope"
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={degrees}
        aria-valuetext={`${degrees} degrees, mostly ${spoken[hue]}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={keys}
      >
        {/* biome-ignore lint/performance/noImgElement: a block has to work without next/image */}
        <img src={stills[mirrors]} alt="" draggable={false} />
        <canvas ref={canvas} data-live={live || undefined} />
        <div ref={ring} className={s.ring} aria-hidden="true">
          <svg viewBox="-110 -110 220 220" aria-hidden="true">
            <circle r="105.5" />
          </svg>
          <i />
        </div>
      </div>

      <div className={s.words}>
        <h1>{title}</h1>
      </div>
      <div className={s.over} aria-hidden="true">
        <div className={s.words}>
          <p className={s.twin}>{title}</p>
        </div>
      </div>

      <div className={s.lead}>
        {children}
        <div>
          <a className={s.go} href="#programme">
            See the programme
            <ArrowRight aria-hidden="true" />
          </a>
          <button type="button" className={s.save} onClick={save}>
            <Download aria-hidden="true" />
            <span aria-live="polite">{saved ? "Saved" : "Save this picture"}</span>
          </button>
        </div>
      </div>

      <fieldset className={s.mirrors}>
        <legend>Mirrors</legend>
        {MIRRORS.map((n) => (
          <label key={n}>
            <input
              type="radio"
              name="mirrors"
              aria-label={`${words[n]} mirrors`}
              checked={mirrors === n}
              onChange={() => {
                chosen.current = n;
                setMirrors(n);
                tube.current?.set(n);
              }}
            />
            <span aria-hidden="true">{n}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
