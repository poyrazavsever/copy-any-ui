"use client";

import { Eraser } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./anamorph-hero.module.css";
import type { Point } from "./optics";
import { inks, pathOf, pictures } from "./pictures";
import type { Stage } from "./stage";

const stills = [
  ["fox", "/blocks/anamorph-hero/fox.webp"],
  ["flamingo", "/blocks/anamorph-hero/flamingo.webp"],
  ["octopus", "/blocks/anamorph-hero/octopus.webp"],
  ["boo", "/blocks/anamorph-hero/boo.webp"],
];
const pens = [
  ["Orange", inks.orange],
  ["Rose", inks.rose],
  ["Mint", inks.mint],
  ["Violet", inks.night],
];
/** One step round the table, in degrees. */
const STEP = 15;

export function Illusion({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const spare = useRef<HTMLCanvasElement>(null);
  const table = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLElement>(null);
  const stage = useRef<Stage | null>(null);
  const breath = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [live, setLive] = useState<"" | "gl" | "plain">("");
  const [id, setId] = useState("fox");
  const [ink, setInk] = useState(inks.orange);
  const [round, setRound] = useState(0);
  const [away, setAway] = useState(false);
  const [nib, setNib] = useState<{ at: Point; screen: Point; down: boolean } | null>(null);
  const drawing = id === "yours";

  useEffect(() => {
    const [view, other, box] = [canvas.current, spare.current, table.current];
    const mark = foot.current;
    if (!view || !other || !box || !mark) return;
    let gone = false;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("./stage").then(({ Stage }) => {
      if (gone) return;
      const css = getComputedStyle(box);
      const colour = (name: string) => css.getPropertyValue(name);
      try {
        stage.current = new Stage({
          canvas: view,
          spare: other,
          foot: mark,
          colours: {
            table: colour("--hero-bg"),
            deep: colour("--hero-deep"),
            lamp: colour("--hero-lamp"),
          },
          picture: pictures[0],
          calm,
          words: [...(box.parentElement?.querySelectorAll("[data-shade]") ?? [])],
          onWalk: (r, off) => {
            setRound(Math.round((r * 180) / Math.PI));
            setAway(off);
          },
          onReady: setLive,
        });
        if (calm) return;
        // Half a step to the side and back, to show what the place is worth.
        breath.current = [
          setTimeout(() => stage.current?.walk(0.62), 1000),
          setTimeout(() => stage.current?.home(), 1900),
        ];
      } catch {
        // No canvas at all: the stills stay and the pictures can still be changed.
      }
    });
    return () => {
      gone = true;
      breath.current.forEach(clearTimeout);
      stage.current?.close();
      stage.current = null;
    };
  }, []);

  const hush = () => breath.current.splice(0).forEach(clearTimeout);
  const place = (e: PointerEvent<HTMLElement>): Point => {
    const box = e.currentTarget.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top];
  };

  const down = (e: PointerEvent<HTMLElement>) => {
    if (e.button || !stage.current) return;
    hush();
    setNib(null);
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.does = stage.current.down(...place(e));
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const { dataset } = e.currentTarget;
    if (dataset.does) stage.current?.move(...place(e));
    else if (e.pointerType === "mouse" && stage.current)
      dataset.over = stage.current.over(...place(e));
  };
  const up = (e: PointerEvent<HTMLElement>) => {
    if (!e.currentTarget.dataset.does) return;
    delete e.currentTarget.dataset.does;
    stage.current?.up();
  };

  const keys = (e: KeyboardEvent) => {
    const step = (
      { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<
        string,
        Point
      >
    )[e.key];
    const view = stage.current;
    if (!view || (!step && e.key !== " ")) return;
    if (!step && !drawing) return;
    e.preventDefault();
    hush();
    if (!drawing) return view.nudge(step[0] * 0.2, step[1] * 0.2);
    const old = nib ?? { at: [0, 0.7] as Point, screen: [0, 0] as Point, down: false };
    let at = old.at;
    let pressed = old.down;
    if (step)
      at = [
        Math.min(0.85, Math.max(-0.85, at[0] + step[0] * 0.05)),
        Math.min(2.1, Math.max(0, at[1] + step[1] * 0.05)),
      ];
    else pressed = !pressed;
    if (pressed) view.stroke(old.at, at);
    setNib({ at, screen: view.spot(at), down: pressed });
  };

  const show = (next: string) => {
    hush();
    setId(next);
    setNib(null);
    const picture = pictures.find((p) => p.id === next);
    if (picture) stage.current?.lay(picture);
    stage.current?.pen(next === "yours" ? ink : "");
    stage.current?.home();
  };

  const steps = Math.max(1, Math.round(Math.abs(round) / STEP));
  let says = drawing
    ? "We did the eyes. Draw on the paper or in the mirror."
    : "Right here. Now walk away from it.";
  if (away)
    says = round
      ? `${steps} ${steps === 1 ? "step" : "steps"} ${round > 0 ? "left" : "right"} and it makes sense`
      : "The paper has slipped";

  return (
    <div className={s.stage} data-live={live || undefined}>
      <div
        ref={table}
        className={s.table}
        data-draw={drawing || undefined}
        role="application"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the arrow keys move the paper and the pen
        tabIndex={0}
        aria-label={
          drawing
            ? "Your own drawing. Arrow keys move the pen in the mirror, Space puts it down and lifts it."
            : `A mirror cylinder on a sheet of paper. In the mirror: ${pictures.find((p) => p.id === id)?.name}. Arrow keys slide the paper.`
        }
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={keys}
      >
        {!live &&
          stills.map(
            ([name, src]) =>
              name === id && (
                // biome-ignore lint/performance/noImgElement: a plain picture under the canvas
                <img key={name} src={src} alt="" />
              ),
          )}
        <i ref={foot} className={s.foot} />
        <canvas ref={canvas} data-on={live === "gl" || undefined} />
        <canvas ref={spare} data-on={live === "plain" || undefined} />
        {drawing && <i className={s.sheet} />}
        {nib && (
          <i
            className={s.nib}
            data-down={nib.down || undefined}
            style={{ left: nib.screen[0], top: nib.screen[1], "--ink": ink } as CSSProperties}
          />
        )}
      </div>

      {children}

      <div className={s.play} data-shade>
        <fieldset className={s.pictures}>
          <legend className={s.hidden}>In the mirror</legend>
          {pictures.map((p) => (
            <label key={p.id}>
              <input
                type="radio"
                name="picture"
                checked={p.id === id}
                onChange={() => show(p.id)}
                disabled={p.id === "yours" && !live}
              />
              <span style={{ background: p.paper }}>
                {p.id === "yours" ? (
                  <b>You</b>
                ) : (
                  <svg viewBox="-120 -120 240 240" aria-hidden="true">
                    {p.shapes.map((shape) => {
                      const d = pathOf(shape.pts);
                      return <path key={shape.ink + d.slice(0, 24)} d={d} fill={shape.ink} />;
                    })}
                  </svg>
                )}
              </span>
              <span className={s.hidden}>{p.id === "yours" ? "Draw your own" : p.name}</span>
            </label>
          ))}
        </fieldset>

        {drawing && (
          <div className={s.pens}>
            <fieldset>
              <legend className={s.hidden}>Ink</legend>
              {pens.map(([name, value]) => (
                <label key={name}>
                  <input
                    type="radio"
                    name="ink"
                    checked={value === ink}
                    onChange={() => {
                      setInk(value);
                      stage.current?.pen(value);
                    }}
                  />
                  <span style={{ background: value }} />
                  <span className={s.hidden}>{name}</span>
                </label>
              ))}
            </fieldset>
            <button type="button" onClick={() => show("yours")}>
              <Eraser aria-hidden="true" /> New sheet
            </button>
          </div>
        )}

        <div className={s.walk}>
          <input
            type="range"
            min={-180}
            max={180}
            step={1}
            value={round}
            disabled={!live}
            onChange={(e) => {
              hush();
              const to = Number(e.target.value);
              // The right place holds you a little.
              stage.current?.walk(Math.abs(to) < 5 ? 0 : (to * Math.PI) / 180);
            }}
            style={{ "--at": (round + 180) / 360 } as CSSProperties}
            onKeyDown={(e) => {
              // Five degrees a key, or the right place would never let go.
              const way = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
              if (!way) return;
              e.preventDefault();
              hush();
              const to = Math.max(-180, Math.min(180, round + way));
              stage.current?.walk((to * Math.PI) / 180);
            }}
            aria-label="Walk round the table"
            aria-valuetext={
              round
                ? `${Math.abs(round)} degrees to the ${round > 0 ? "right" : "left"}`
                : "The right place"
            }
          />
          <p role="status">
            {says}
            {away && (
              <button
                type="button"
                onClick={() => {
                  hush();
                  stage.current?.home();
                }}
              >
                Take me there
              </button>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
