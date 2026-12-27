"use client";

import { ArrowRight } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./knot-hero.module.css";
import { type KnotId, knotOf, knots } from "./knots";
import type { Pull } from "./pull";

export function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pull = useRef<Pull | null>(null);
  const hint = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [live, setLive] = useState(false);
  const [id, setId] = useState<KnotId>("eight");
  const [percent, setPercent] = useState(0);
  const [holds, setHolds] = useState(false);
  const knot = knotOf(id);

  useEffect(() => {
    const [view, box] = [canvas.current, stage.current];
    if (!view || !box) return;
    let gone = false;
    let stop = () => {};
    import("./pull").then(({ Pull }) => {
      if (gone) return;
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const css = getComputedStyle(box);
      const color = (name: string) => css.getPropertyValue(name).trim();
      try {
        pull.current = new Pull(
          view,
          box,
          knotOf("eight"),
          {
            rope: color("--sec-rope"),
            tracer: color("--sec-tracer"),
            ink: color("--sec-fg"),
            ground: color("--sec-bg"),
          },
          calm,
          (tight, holding) => {
            setPercent(Math.round(tight * 100));
            setHolds(holding);
          },
        );
      } catch {
        return; // No WebGL: the still pictures stay and the slider swaps them.
      }
      setLive(true);
      if (!calm)
        // One short tug, to show that it moves.
        hint.current = [
          setTimeout(() => pull.current?.to(0.16, 40), 900),
          setTimeout(() => pull.current?.to(0, 24), 1350),
        ];
      let near = true;
      const rest = () => pull.current?.rest(!near || document.hidden);
      const size = new ResizeObserver(() => pull.current?.fit());
      const seen = new IntersectionObserver(([entry]) => {
        near = entry.isIntersecting;
        rest();
      });
      const lost = () => {
        pull.current = null;
        setLive(false);
      };
      size.observe(view);
      seen.observe(box);
      document.addEventListener("visibilitychange", rest);
      view.addEventListener("webglcontextlost", lost);
      stop = () => {
        size.disconnect();
        seen.disconnect();
        document.removeEventListener("visibilitychange", rest);
        view.removeEventListener("webglcontextlost", lost);
      };
    });
    return () => {
      gone = true;
      stop();
      hint.current.forEach(clearTimeout);
      pull.current?.close();
      pull.current = null;
    };
  }, []);

  const set = (tight: number, stiff?: number) => {
    hint.current.splice(0).forEach(clearTimeout);
    if (pull.current) {
      pull.current.to(tight, stiff);
      return;
    }
    const at = Math.min(1, Math.max(0, tight));
    setPercent(Math.round(at * 100));
    setHolds(at === 1);
  };

  const hand = useRef<{ x: number; side: -1 | 1; moved: boolean } | null>(null);
  const drop = () => {
    if (!hand.current) return;
    const { moved } = hand.current;
    hand.current = null;
    pull.current?.release();
    if (!moved && !pull.current) set(holds ? 0 : 1);
  };
  const grip = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.button) return;
      hint.current.splice(0).forEach(clearTimeout);
      const box = e.currentTarget.getBoundingClientRect();
      const side = e.clientX < box.left + box.width / 2 ? -1 : 1;
      if (pull.current && !pull.current.grab(side)) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      hand.current = { x: e.clientX, side, moved: false };
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const h = hand.current;
      if (!h) return;
      const way = (e.clientX - h.x) * h.side;
      if (Math.abs(way) > 3) h.moved = true;
      pull.current?.drag(way);
    },
    onPointerUp: drop,
    onPointerCancel: drop,
    onKeyDown(e: KeyboardEvent) {
      const now = pull.current?.level ?? percent / 100;
      const to = (
        {
          ArrowRight: now + 0.1,
          ArrowUp: now + 0.1,
          ArrowLeft: now - 0.1,
          ArrowDown: now - 0.1,
          PageUp: now + 0.3,
          PageDown: now - 0.3,
          Home: 0,
          End: 1.02,
        } as Record<string, number>
      )[e.key];
      if (to === undefined) return;
      e.preventDefault();
      set(to > 0.99 ? 1.02 : to, 160);
    },
  };

  const pick = (next: KnotId) => {
    hint.current.splice(0).forEach(clearTimeout);
    if (next === id) {
      // The knot that is already there is shaken loose, or pulled tight.
      set(holds || percent > 50 ? 0 : 1.02, 34);
      return;
    }
    setId(next);
    setPercent(0);
    setHolds(false);
    pull.current?.retie(knotOf(next));
  };

  return (
    <section className={s.hero} aria-labelledby="knot-title">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Fennick
        </a>
        <p>Rope for rock and sea</p>
      </header>

      <h1 id="knot-title" key={holds ? "holds" : "pull"} data-holds={holds || undefined}>
        {holds ? "Now it holds." : "Pull it tight."}
      </h1>

      <div
        className={s.stage}
        ref={stage}
        style={
          { "--wide": knot.wide, "--narrow": knot.narrow, "--tall": knot.tall } as CSSProperties
        }
      >
        {!live && (
          <div className={s.shelf}>
            {/* biome-ignore lint/performance/noImgElement: this block is copied into projects without next/image set up */}
            <img
              className={s.still}
              src={percent > 50 ? knot.tight : knot.loose}
              width={2304}
              height={544}
              alt=""
            />
          </div>
        )}
        <div className={s.scene} aria-hidden="true" data-live={live || undefined}>
          <canvas ref={canvas} />
        </div>
        <div
          className={s.grip}
          role="slider"
          tabIndex={0}
          aria-label={`${knot.name}, how tight`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={holds ? "Tight, it holds" : `${percent}% tight`}
          {...grip}
        />
      </div>

      <div className={s.foot}>
        <div className={s.ties}>
          <fieldset aria-label="Tie another knot">
            {knots.map((k) => (
              <button
                key={k.id}
                type="button"
                aria-pressed={k.id === id}
                onClick={() => pick(k.id)}
              >
                {k.name}
              </button>
            ))}
          </fieldset>
          <p aria-live="polite">{knot.use}</p>
        </div>
        <div className={s.buy}>
          <p>Braided in Whitby, with one cobalt tracer in every metre.</p>
          <a className={s.button} href="#buy">
            Buy it by the metre
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
