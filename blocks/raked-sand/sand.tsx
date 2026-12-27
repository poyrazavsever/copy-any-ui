"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { layStones, type Rect, type Word } from "./field";
import { CLEARED, createGarden, type Garden, type Scene } from "./garden";
import s from "./raked-sand.module.css";

const HEADLINE = ["say", "nothing"];
/** The rake trails the hand by this much, which is what turns it. */
const HANDLE = 16;

type Rake = { x: number; y: number; angle: number; set: boolean };

const rgb = (value: string): [number, number, number] => {
  const n = Number.parseInt(value.trim().slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function Sand() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tool = useRef<HTMLDivElement>(null);
  const garden = useRef<Garden | undefined>(undefined);
  const rake = useRef<Rake>({ x: 0, y: 0, angle: 0, set: false });
  /** Where the arrow keys hold the handle. */
  const hand = useRef<[number, number] | undefined>(undefined);
  const pending = useRef<[number, number][]>([]);
  const pointer = useRef<number | undefined>(undefined);
  const ask = useRef(() => {});
  const gust = useRef(1);
  const [ready, setReady] = useState(false);
  const [marked, setMarked] = useState(false);

  useEffect(() => {
    const [area, sheet] = [root.current, canvas.current];
    if (!area || !sheet) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let alive = true;
    let frame = 0;
    let timer = 0;
    let visible = true;
    let quiet = Number.POSITIVE_INFINITY;
    let size = "";
    let settle = 0;

    const scene = (): Scene => {
      const box = area.getBoundingClientRect();
      const css = getComputedStyle(area);
      const color = (name: string) => rgb(css.getPropertyValue(name));
      const rect = (el: Element, dx: number, dy: number): Rect => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - box.left - dx,
          y: r.top - box.top - dy,
          w: r.width + dx * 2,
          h: r.height + dy * 2,
        };
      };
      const spans = [...area.querySelectorAll<HTMLElement>("[data-word]")];
      const type = getComputedStyle(spans[0]);
      const fontSize = Number.parseFloat(type.fontSize);
      const c = document.createElement("canvas").getContext("2d");
      const font = `${type.fontWeight} ${fontSize}px ${type.fontFamily}`;
      if (c) c.font = font;
      const words: Word[] = spans.map((el) => {
        const r = el.getBoundingClientRect();
        const m = c?.measureText("x");
        // the baseline sits where the line box puts it: half the leading below the ascent
        const [up, down] = [m?.fontBoundingBoxAscent ?? 0, m?.fontBoundingBoxDescent ?? 0];
        return {
          text: el.textContent ?? "",
          x: r.left - box.left,
          y: r.top - box.top + r.height / 2 + (up - down) / 2,
        };
      });
      const head = area.querySelector("header")?.getBoundingClientRect();
      return {
        width: Math.round(box.width),
        height: Math.round(box.height),
        ...layStones(box.width, box.height),
        calm: [...area.querySelectorAll("[data-calm]")].map((el) => rect(el, 40, 20)),
        top: head ? head.bottom - box.top : 0,
        words,
        font,
        fontSize,
        spacing: type.letterSpacing === "normal" ? "0px" : type.letterSpacing,
        colors: {
          sand: color("--sec-bg"),
          light: color("--sec-light"),
          shade: color("--sec-shade"),
          basalt: color("--sec-stone"),
        },
      };
    };

    const pull = () => {
      const g = garden.current;
      const r = rake.current;
      if (!g) return;
      for (const [x, y] of pending.current) {
        if (!r.set) {
          Object.assign(r, { x, y, set: true, angle: Number.NaN });
          continue;
        }
        const [dx, dy] = [x - r.x, y - r.y];
        const far = Math.hypot(dx, dy);
        if (far <= HANDLE) continue;
        const angle = Math.atan2(dy, dx);
        const begin = Number.isNaN(r.angle);
        if (begin) g.rake(r.x, r.y, angle, true);
        r.x = x - Math.cos(angle) * HANDLE;
        r.y = y - Math.sin(angle) * HANDLE;
        r.angle = angle;
        g.rake(r.x, r.y, angle, false);
        quiet = 0;
      }
      pending.current = [];
      if (tool.current && !Number.isNaN(r.angle))
        tool.current.style.transform = `translate(${r.x}px, ${r.y}px) rotate(${r.angle}rad)`;
    };

    const draw = () => {
      frame = 0;
      pull();
      garden.current?.show();
      if (quiet === 0) {
        setMarked(true);
        tick();
      }
    };
    const request = () => {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    ask.current = request;

    /* The wind works ten times a second while there is anything to clear, and then sleeps. */
    const tick = () => {
      if (timer) return;
      const every = gust.current > 1 ? 30 : 100;
      timer = window.setTimeout(() => {
        timer = 0;
        const g = garden.current;
        if (!g || !visible || document.hidden) return;
        if (pointer.current === undefined) {
          if (calm.matches && gust.current === 1) return;
          const jump = calm.matches ? 1000 : every / 1000;
          g.blow(jump, gust.current);
          quiet += jump * gust.current;
          request();
        }
        if (quiet > CLEARED) {
          quiet = Number.POSITIVE_INFINITY;
          gust.current = 1;
          setMarked(false);
        } else tick();
      }, every);
    };
    const wake = () => {
      request();
      if (quiet < CLEARED) tick();
    };

    const lay = async () => {
      const g = garden.current;
      if (!g) return;
      const now = `${area.clientWidth} ${area.clientHeight} ${devicePixelRatio}`;
      if (now === size) return;
      size = now;
      const next = scene();
      area.style.setProperty("--pitch", `${next.pitch}px`);
      await g.lay(next);
      quiet = Number.POSITIVE_INFINITY;
      setMarked(false);
      g.show();
    };
    const resized = new ResizeObserver(() => {
      clearTimeout(settle);
      settle = window.setTimeout(lay, 140);
    });
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    const lost = (e: Event) => {
      e.preventDefault();
      setReady(false);
    };
    sheet.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", wake);

    (async () => {
      await document.fonts.ready;
      const g = await createGarden(sheet);
      if (!alive || !g) return;
      garden.current = g;
      await lay();
      if (!(await g.drawn()) || !alive) return;
      setReady(true);
      resized.observe(area);
      seen.observe(area);
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      clearTimeout(settle);
      resized.disconnect();
      seen.disconnect();
      sheet.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", wake);
      garden.current = undefined;
    };
  }, []);

  const place = (e: { clientX: number; clientY: number }): [number, number] => {
    const r = canvas.current?.getBoundingClientRect();
    return [e.clientX - (r?.left ?? 0), e.clientY - (r?.top ?? 0)];
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0 || !ready) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointer.current = e.pointerId;
    gust.current = 1;
    rake.current.set = false;
    hand.current = undefined;
    pending.current = [place(e)];
    ask.current();
  };
  const move = (e: PointerEvent) => {
    if (pointer.current !== e.pointerId) return;
    if (tool.current) tool.current.dataset.on = "";
    const all = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const one of all.length ? all : [e.nativeEvent]) pending.current.push(place(one));
    ask.current();
  };
  const up = (e: PointerEvent) => {
    if (pointer.current !== e.pointerId) return;
    pointer.current = undefined;
    if (tool.current) delete tool.current.dataset.on;
  };

  const smooth = () => {
    gust.current = 14;
    ask.current();
  };
  const key = (e: KeyboardEvent) => {
    if (!ready) return;
    if (e.key === "Escape") {
      if (tool.current) delete tool.current.dataset.on;
      return smooth();
    }
    const by = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];
    const box = canvas.current;
    if (!by || !box) return;
    e.preventDefault();
    if (!hand.current) {
      hand.current = [box.clientWidth * 0.3, box.clientHeight * 0.3];
      rake.current.set = false;
      pending.current = [hand.current];
    }
    const [hx, hy] = hand.current;
    const clamp = (n: number, top: number) => Math.min(top, Math.max(0, n));
    gust.current = 1;
    if (tool.current) tool.current.dataset.on = "";
    // small steps, so that a corner becomes a bend
    for (let i = 1; i <= 6; i++) {
      hand.current = [
        clamp(hx + by[0] * i * 4, box.clientWidth),
        clamp(hy + by[1] * i * 4, box.clientHeight),
      ];
      pending.current.push(hand.current);
    }
    ask.current();
  };

  return (
    <section className={s.hero} ref={root} data-ready={ready || undefined}>
      <picture className={s.still}>
        <source
          media="(min-width: 760px) and (min-aspect-ratio: 21/20)"
          srcSet="/blocks/raked-sand/wide.webp"
        />
        <img
          src="/blocks/raked-sand/tall.webp"
          alt=""
          width={780}
          height={1688}
          fetchPriority="high"
        />
      </picture>
      <div
        className={s.sand}
        role="application"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: it takes the arrow keys
        tabIndex={ready ? 0 : -1}
        aria-label="Raked sand with three stones. Pull the rake with the arrow keys, Escape smooths the sand."
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        onBlur={() => {
          if (tool.current) delete tool.current.dataset.on;
        }}
      >
        <canvas ref={canvas} />
        <div className={s.rake} ref={tool} aria-hidden="true" />
      </div>

      <header className={s.header}>
        <a className={s.brand} href="#top">
          Unsaid
        </a>
        <a href="#rooms">Rooms</a>
        <a href="#way">The way here</a>
      </header>

      <h1 className={s.headline}>
        {HEADLINE.map((word, i) => (
          <span key={word}>
            {i > 0 && " "}
            <span data-word="">{word}</span>
          </span>
        ))}
      </h1>

      <div className={s.foot}>
        <div className={s.line} data-calm="">
          <p>A guesthouse where nobody talks. Nine rooms, two miles from the nearest road.</p>
          <div className={s.actions}>
            <a className={s.book} href="#nights">
              Choose your nights
            </a>
            <button type="button" onClick={smooth} disabled={!marked}>
              {marked ? "Smooth the sand" : "or rake the sand"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
