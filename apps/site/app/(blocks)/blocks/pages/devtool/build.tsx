"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./devtool.module.css";
import { glyphs } from "./glyphs";
import { PixelText } from "./pixel-text";
import { createScene, type Scene } from "./scene";

const LINES = ["SOFTWARE", "IN SMALL"];
const LAST = "PIECES";
const COMMANDS = ["spin", "scatter", "stack"] as const;

/** Hero: the headline and the cubes beside it are one scene, and the prompt rebuilds its last line. */
export function Build() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const redraw = useRef<() => void>(() => {});
  const [word, setWord] = useState("");
  const [live, setLive] = useState(false);
  const last = word || LAST;

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const st = stage.current;
    if (!el || !cv || !st) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rgb = getComputedStyle(el).getPropertyValue("--ink-rgb").split(",").map(Number);
    const sc = createScene(cv, [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255], still);
    if (!sc) return;
    scene.current = sc;

    const measure = () => {
      const box = el.getBoundingClientRect();
      const g = st.getBoundingClientRect();
      const lines = [...el.querySelectorAll<HTMLElement>("[data-line]")].map((l) => {
        const r = l.getBoundingClientRect();
        return { x: r.left - box.left, y: r.top - box.top, cell: r.height / 5 };
      });
      sc.setLayout({
        width: box.width,
        height: box.height,
        lines,
        stage: { x: g.left - box.left, y: g.top - box.top, w: g.width, h: g.height },
      });
    };
    const begin = performance.now();
    let frame = 0;
    let seen = true;
    const tick = (now: number) => {
      sc.draw((now - begin) / 1000);
      frame = seen && !still ? requestAnimationFrame(tick) : 0;
    };
    redraw.current = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    measure();
    sc.setText([...LINES, LAST]);
    setLive(true);
    redraw.current();

    const ro = new ResizeObserver(() => {
      measure();
      redraw.current();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) redraw.current();
    });
    io.observe(el);
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      sc.point(e.clientX - r.left, e.clientY - r.top);
    };
    const leave = () => sc.point(-9999, -9999);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      scene.current = null;
    };
  }, []);

  const run = (name: string) => {
    scene.current?.command(name);
    redraw.current();
  };
  const type = (value: string) => {
    const next = [...value.toUpperCase()]
      .filter((c) => glyphs[c])
      .join("")
      .slice(0, 8);
    setWord(next);
    scene.current?.setText([...LINES, next || LAST]);
    redraw.current();
  };

  return (
    <section ref={root} className={s.hero} data-live={live || undefined}>
      <canvas ref={canvas} className={s.scene} />
      <div className={s.heroText}>
        <h1 className={s.headline}>
          <span className={s.srOnly}>Software in small pieces</span>
          {[...LINES, last].map((l, i) => (
            <span key={LINES[i] ?? "last"} data-line className={s.line}>
              <PixelText text={l} />
            </span>
          ))}
        </h1>
        <p className={s.lead}>
          Octet makes desktop apps that each do one job, open at once and never ask you to sign in.
        </p>
        <a href="#apps" className={s.button}>
          See the four apps <ArrowUpRight aria-hidden="true" strokeWidth={1.25} />
        </a>
        <form
          className={s.prompt}
          onSubmit={(e) => {
            e.preventDefault();
            const c = word.toLowerCase();
            run(COMMANDS.find((x) => x === c) ?? "spin");
          }}
        >
          <label htmlFor="octet-build">&gt; build</label>
          <input
            id="octet-build"
            value={word}
            onChange={(e) => type(e.target.value)}
            placeholder="your own word"
            autoComplete="off"
            spellCheck={false}
            maxLength={8}
          />
          <span className={s.commands}>
            {COMMANDS.map((c) => (
              <button key={c} type="button" onClick={() => run(c)}>
                {c}
              </button>
            ))}
          </span>
        </form>
      </div>
      <div ref={stage} className={s.stage} />
    </section>
  );
}
