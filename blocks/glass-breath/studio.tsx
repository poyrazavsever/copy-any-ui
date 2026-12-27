"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { BREATH, Glass, type Report } from "./glass";
import s from "./glass-breath.module.css";
import { COLOURS, type ColourId, firstLamp, lampOf, shelf } from "./lamp";

const STILLS: Record<ColourId, string> = {
  rose: "/blocks/glass-breath/rose.webp",
  green: "/blocks/glass-breath/green.webp",
  both: "/blocks/glass-breath/both.webp",
};

const HINT = "Move sideways while you hold to turn it.";

export function Studio() {
  const [lamp, setLamp] = useState(firstLamp);
  const [colour, setColour] = useState<ColourId>("both");
  const [ready, setReady] = useState(false);
  const [working, setWorking] = useState(false);
  const [down, setDown] = useState(false);
  const [held, setHeld] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLParagraphElement>(null);
  const still = useRef<HTMLImageElement>(null);
  const glass = useRef<Glass | null>(null);
  const number = useRef(firstLamp.number);
  const tint = useRef<ColourId>("both");
  const calm = useRef(false);
  const pointer = useRef<{ id: number; x: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const since = useRef(0);

  const finish = useCallback((shape: typeof firstLamp.shape, seconds: number) => {
    number.current += 1;
    setLamp(lampOf(number.current, shape, seconds));
    setWorking(false);
    setHeld(false);
  }, []);

  const report = useCallback((r: Report) => {
    const p = note.current;
    if (!p) return;
    let text = HINT;
    if (r.stage === "soft") {
      const degrees = Math.round((520 + 580 * Math.max(0, r.heat)) / 10) * 10;
      text = r.full
        ? "That is all your lungs hold. Let go."
        : r.heat < 0.98 && r.seconds > 0.95
          ? `Cooling, ${degrees} °C`
          : `Blowing, ${r.seconds.toFixed(1)} s`;
    } else if (r.stage === "leaving") text = "A new gather from the furnace";
    else if (r.stage === "fitting") text = "Off the pipe, onto the cord";
    if (p.textContent !== text) p.textContent = text;
  }, []);

  useEffect(() => {
    calm.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = canvas.current;
    if (!el) return;
    try {
      glass.current = new Glass(el, firstLamp.shape, tint.current, {
        report,
        done: finish,
        ready: () => setReady(true),
        lost: () => {
          glass.current = null;
          setReady(false);
          setWorking(false);
        },
      });
    } catch {
      glass.current = null;
    }
    return () => {
      clearTimeout(timer.current);
      glass.current?.close();
      glass.current = null;
    };
  }, [finish, report]);

  const press = () => {
    setDown(true);
    if (calm.current) {
      const shape = shelf[(number.current - firstLamp.number) % shelf.length];
      glass.current?.place(shape);
      finish(shape, 1.8 + ((number.current * 7) % 20) / 10);
      return;
    }
    setWorking(true);
    if (glass.current) {
      glass.current.press();
      return;
    }
    // without WebGL the drawn lamp grows with the breath
    since.current = performance.now();
    const img = still.current;
    clearTimeout(timer.current);
    if (note.current) note.current.textContent = "Blowing";
    if (!img) return;
    img.style.transition = "none";
    img.style.scale = "0.35";
    img.style.filter = "grayscale(1) sepia(1) saturate(5) hue-rotate(-20deg) brightness(1.1)";
    img.getBoundingClientRect();
    img.style.transition = `scale ${BREATH}s cubic-bezier(0.2, 0.7, 0.4, 1)`;
    img.style.scale = "1";
  };

  const release = () => {
    setDown(false);
    if (calm.current) return;
    if (glass.current) {
      glass.current.release();
      return;
    }
    const img = still.current;
    if (!img || !since.current) return;
    const seconds = Math.max(0.9, Math.min(BREATH, (performance.now() - since.current) / 1000));
    since.current = 0;
    const size = 0.62 + 0.38 * (seconds / BREATH);
    img.style.transition = "scale 0.5s ease-out, filter 1.6s ease-in 0.2s";
    img.style.scale = String(size);
    img.style.filter = "none";
    if (note.current) note.current.textContent = "Cooling";
    timer.current = setTimeout(() => {
      if (note.current) note.current.textContent = HINT;
      const { shape } = firstLamp;
      finish({ ...shape, radius: shape.radius * size, height: shape.height * size }, seconds);
    }, 1800);
  };

  const move = (e: React.PointerEvent) => {
    const wide = stage.current?.clientWidth ?? 1;
    if (pointer.current?.id === e.pointerId) {
      glass.current?.turn((e.clientX - pointer.current.x) / wide);
      pointer.current.x = e.clientX;
    } else if (e.pointerType === "mouse" && !calm.current) {
      const box = stage.current?.getBoundingClientRect();
      if (box) glass.current?.look(((e.clientX - box.left) / box.width - 0.5) * 0.9);
    }
  };

  const begin = (e: React.PointerEvent) => {
    if (e.button || pointer.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointer.current = { id: e.pointerId, x: e.clientX };
    press();
  };

  const end = (e: React.PointerEvent) => {
    if (pointer.current?.id !== e.pointerId) return;
    pointer.current = null;
    release();
  };

  const hand = {
    onPointerDown: begin,
    onPointerMove: move,
    onPointerUp: end,
    onPointerCancel: end,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };

  const found = COLOURS.find((one) => one.id === colour)?.name.toLowerCase();
  const name = colour === "both" ? "both colours" : found;
  return (
    <>
      <div
        className={s.stage}
        ref={stage}
        aria-hidden="true"
        data-ready={ready ? "" : undefined}
        data-down={down ? "" : undefined}
        {...hand}
      >
        {/* biome-ignore lint/performance/noImgElement: a plain local webp under the canvas */}
        <img ref={still} src={STILLS[colour]} alt="" width={1200} height={1200} draggable={false} />
        <canvas ref={canvas} />
      </div>

      <div className={s.words}>
        <h1>
          <span>Every lamp </span>
          <span>is one breath</span>
        </h1>
        <p>
          Yours can be the next. Blow for as long as you like, then let go. Turn the glass and it
          stays round, leave it hanging and it grows long.
        </p>
        <div className={s.blow}>
          <button
            type="button"
            className={s.hold}
            data-down={down ? "" : undefined}
            style={{ "--breath": `${BREATH}s` } as CSSProperties}
            aria-describedby="glass-note"
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                glass.current?.turn(e.key === "ArrowLeft" ? -0.05 : 0.05);
                e.preventDefault();
              }
              if (e.key !== " " && e.key !== "Enter") return;
              e.preventDefault();
              if (!e.repeat) press();
            }}
            onKeyUp={(e) => {
              if (e.key === " " || e.key === "Enter") release();
            }}
            onBlur={() => down && release()}
            onClick={(e) => {
              // a press from a screen reader has no length of its own
              if (e.detail !== 0 || down) return;
              press();
              timer.current = setTimeout(release, 2600);
            }}
            {...hand}
          >
            <span>Hold to blow</span>
          </button>
          <p id="glass-note" className={s.note} ref={note}>
            {HINT}
          </p>
        </div>
      </div>

      <div className={s.lamp} data-working={working ? "" : undefined}>
        <div className={s.facts} aria-live="polite">
          <h2>
            {lamp.verdict}, no. {lamp.number}
          </h2>
          <p>
            {lamp.wide} by {lamp.tall} cm, blown in {lamp.seconds.toFixed(1)} seconds
          </p>
        </div>
        <fieldset className={s.colours}>
          <legend className={s.hiddenText}>Colour of the glass</legend>
          {COLOURS.map((one) => (
            <label key={one.id} data-colour={one.id} title={one.name}>
              <input
                type="radio"
                name="glass-colour"
                value={one.id}
                checked={colour === one.id}
                onChange={() => {
                  setColour(one.id);
                  tint.current = one.id;
                  glass.current?.paintIn(one.id);
                  setHeld(false);
                }}
              />
              <span className={s.hiddenText}>{one.name}</span>
            </label>
          ))}
        </fieldset>
        <button
          type="button"
          className={s.keep}
          disabled={working}
          aria-pressed={held}
          onClick={() => setHeld(!held)}
        >
          <span>{held ? "Kept for you" : "Keep this one"}</span>
          <strong>£{lamp.price}</strong>
        </button>
        <p className={s.small} aria-live="polite">
          {held
            ? `No. ${lamp.number} in ${name} waits at the workshop until Friday.`
            : "Blown again by hand to this shape, then cooled overnight."}
        </p>
      </div>
    </>
  );
}
