"use client";

import { ArrowLeft } from "lucide-react";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./lost-glass.module.css";
import { glassScene } from "./scene";
import { areaOf, middle } from "./shatter";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Glass() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof glassScene>>(null);
  const wake = useRef(() => {});
  const tools = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const tap = useRef({ x: 0, y: 0 });
  const [state, setState] = useState<"whole" | "broken" | "gone">("whole");
  const [said, setSaid] = useState("");

  useEffect(() => {
    const el = stage.current;
    const board = canvas.current;
    if (!el || !board) return;
    const ink = getComputedStyle(el);
    const colour = (name: string) => ink.getPropertyValue(`--sec-${name}`).trim();

    // The words on the glass sit exactly over the same words in the page behind it.
    const print = (pen: CanvasRenderingContext2D) => {
      const base = el.getBoundingClientRect();
      pen.fillStyle = colour("pane-fg");
      pen.textBaseline = "alphabetic";
      for (const item of el.querySelectorAll<HTMLElement>("[data-print]")) {
        const look = getComputedStyle(item);
        if (look.display === "none") continue;
        const range = document.createRange();
        range.selectNodeContents(item);
        const box = range.getBoundingClientRect();
        pen.font = `${look.fontWeight} ${look.fontSize} ${look.fontFamily}`;
        pen.letterSpacing = look.letterSpacing === "normal" ? "0px" : look.letterSpacing;
        const size = pen.measureText(item.textContent ?? "");
        const tall = size.fontBoundingBoxAscent + size.fontBoundingBoxDescent;
        pen.fillText(
          item.textContent ?? "",
          box.left - base.left,
          box.top - base.top + (box.height - tall) / 2 + size.fontBoundingBoxAscent,
        );
      }
    };

    const glass = glassScene(
      board,
      {
        pane: colour("pane"),
        shade: colour("pane-shade"),
        deep: colour("edge-deep"),
        edge: colour("edge"),
        lit: colour("edge-lit"),
      },
      print,
    );
    scene.current = glass;

    let frame = 0;
    let last = 0;
    let seen = true;
    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
      last = now;
      if (glass.step(dt) === "mended") {
        held.current = tools.current?.lastElementChild === document.activeElement;
        setState("whole");
      }
      frame = seen && !calm() ? requestAnimationFrame(tick) : 0;
    };
    wake.current = () => {
      if (calm()) glass.draw();
      else if (!frame && seen) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const base = el.getBoundingClientRect();
      const box = words.current?.getBoundingClientRect() ?? base;
      glass.resize(w, h, Math.min(devicePixelRatio, 2), {
        x: w / 2,
        y: box.top - base.top + box.height / 2,
        rx: Math.min(w * 0.485, Math.max(box.width * 0.72, Math.min(w * 0.245, h * 0.45))),
        ry: Math.min(h * 0.42, Math.max(box.height * 0.66, h * 0.37)),
      });
      el.dataset.ready = "";
      setState("whole");
      wake.current();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake.current();
    });
    io.observe(el);
    let live = true;
    document.fonts.ready.then(() => live && glass.repaint());
    return () => {
      live = false;
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  // A button that disappears hands the focus to the one that is left.
  useEffect(() => {
    const [stone, repair] = tools.current?.querySelectorAll("button") ?? [];
    if (held.current && stone && repair) (state === "whole" ? stone : repair).focus();
    held.current = false;
  }, [state]);

  const hit = (x: number, y: number) => {
    const glass = scene.current;
    if (!glass?.hit(x, y, calm())) return false;
    const gone = glass.left < 0.04;
    if (gone) held.current = !!tools.current?.contains(document.activeElement);
    setState(gone ? "gone" : "broken");
    wake.current();
    return true;
  };

  const press = (e: PointerEvent) => {
    if (e.button || (e.target as Element).closest("a, button")) return;
    const b = e.currentTarget.getBoundingClientRect();
    if (e.type === "pointerdown") {
      tap.current = { x: e.clientX, y: e.clientY };
      if (e.pointerType !== "mouse") return;
    } else if (
      e.pointerType === "mouse" ||
      Math.hypot(e.clientX - tap.current.x, e.clientY - tap.current.y) > 12
    )
      return;
    hit(e.clientX - b.left, e.clientY - b.top);
  };

  /** For the keyboard: the stone goes where the most glass is left. */
  const throwStone = () => {
    const glass = scene.current;
    if (!glass?.pieces.length) return;
    const biggest = glass.pieces.reduce((a, b) => (areaOf(b) > areaOf(a) ? b : a));
    const [x, y] = middle(biggest);
    hit(x, y);
    setSaid(glass.left < 0.04 ? "All the glass is gone." : "Another piece fell out.");
  };

  const mend = () => {
    scene.current?.mend(calm());
    if (calm()) setState("whole");
    setSaid("The pane is back as it was.");
    wake.current();
  };

  return (
    <div ref={stage} className={s.stage} onPointerDown={press} onPointerUp={press}>
      <header className={s.head}>
        <a href="#home" className={s.brand}>
          <span data-print="">Fennimore</span>
        </a>
        <nav aria-label="Main">
          <a href="#rooms">
            <span data-print="">Rooms</span>
          </a>
          <a href="#kitchen">
            <span data-print="">Kitchen</span>
          </a>
          <a href="#find-us">
            <span data-print="">Find us</span>
          </a>
        </nav>
      </header>

      <div ref={words} className={s.words}>
        <h1>404</h1>
        <p>There was a page here until a minute ago. Press the glass if it helps, we have more.</p>
        <div className={s.ways}>
          <a href="#home">To the front door</a>
          <button type="button" onClick={() => history.back()}>
            <ArrowLeft aria-hidden="true" />
            Go back
          </button>
        </div>
      </div>

      <canvas ref={canvas} className={s.glass} />

      <div ref={tools} className={s.tools}>
        <button type="button" onClick={throwStone} disabled={state === "gone"}>
          Throw a stone
        </button>
        <button type="button" onClick={mend} disabled={state === "whole"}>
          Repair
        </button>
      </div>
      <p className={s.said} aria-live="polite">
        {said}
      </p>
    </div>
  );
}
