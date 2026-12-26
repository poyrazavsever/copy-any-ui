"use client";

import { Undo2 } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { useBasket } from "./basket";
import { OWN_PRICE, pounds } from "./goods";
import {
  type Blob,
  type Comb,
  comb,
  drop,
  paint,
  pull,
  skim,
  swell,
  swirl,
  TRAY,
  warpAll,
} from "./marble";
import { INK, type InkName, patterns, shower } from "./patterns";
import { drawSheet, type Scene, TIMES } from "./sheet";
import s from "./stationer.module.css";

const inks: { id: InkName; name: string }[] = [
  { id: "vermilion", name: "Vermilion" },
  { id: "saffron", name: "Saffron" },
  { id: "turquoise", name: "Turquoise" },
  { id: "ultramarine", name: "Ultramarine" },
  { id: "navy", name: "Navy" },
  { id: "white", name: "White" },
];

type Tool = "wide" | "comb" | "fine" | "nests";
const tools: { id: Tool; name: string; path: string }[] = [
  { id: "wide", name: "There and back", path: "M2 6h20l-4-3M26 18H6l4 3" },
  { id: "comb", name: "Comb", path: "M2 5h24M4 5v14M14 5v14M24 5v14" },
  { id: "fine", name: "Fine comb", path: "M2 5h24M4 5v14M8 5v14M12 5v14M16 5v14M20 5v14M24 5v14" },
  {
    id: "nests",
    name: "Nests",
    path: "M14 12c0-2 3-2 3 .4 0 3.6-6.4 3.4-6.4-.6 0-5.4 9.8-5.2 9.8.8 0 7-13.4 6.6-13.4-1",
  },
];

const PASS = 1150;
const STYLUS = 30;
const STEP = STYLUS / 3;
const MOST_DROPS = 260;

type Stage = "ink" | "laying" | "done";
type Growing = { x: number; y: number; area: number; goal: number; held: boolean };

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Tray() {
  const { add } = useBasket();
  const [ink, setInk] = useState<InkName>("vermilion");
  const [stage, setStage] = useState<Stage>("ink");
  const [ready, setReady] = useState(false);
  const [undoable, setUndoable] = useState(false);
  const [said, setSaid] = useState("");
  const [bought, setBought] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const water = useRef<HTMLCanvasElement>(null);
  const air = useRef<HTMLCanvasElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const act = useRef<ReturnType<typeof makeTray>>(null);

  useEffect(() => {
    if (!box.current || !water.current || !air.current) return;
    const tray = makeTray(box.current, water.current, air.current, {
      onReady: () => setReady(true),
      onHistory: setUndoable,
      onStage: (next) => {
        setStage(next);
        if (next === "done") setSaid("Your notebook is ready");
      },
    });
    act.current = tray;
    return () => {
      act.current = null;
      tray?.stop();
    };
  }, []);

  /* The button that was pressed goes away with its stage; the keyboard goes on to the next one. */
  const result = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (document.activeElement !== document.body) return;
    if (stage === "done") result.current?.querySelector("button")?.focus({ preventScroll: true });
    else if (stage === "laying") box.current?.focus({ preventScroll: true });
  }, [stage]);

  /* On a keyboard: arrows move a dropper, Enter lets go, Shift and an arrow pulls the ink. */
  const spot = useRef({ x: 0.5, y: 0.5 });
  const onKey = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget || stage !== "ink") return;
    const way = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];
    const at = spot.current;
    if (way) {
      const from = { ...at };
      at.x = Math.min(0.98, Math.max(0.02, at.x + way[0] * 0.03));
      at.y = Math.min(0.96, Math.max(0.04, at.y + way[1] * 0.06));
      if (e.shiftKey) act.current?.pullTo(from, at);
    } else if (e.key === "Enter" || e.key === " ") act.current?.dropAt(at, INK[ink]);
    else return;
    e.preventDefault();
    if (marker.current) {
      marker.current.style.left = `${at.x * 100}%`;
      marker.current.style.top = `${at.y * 100}%`;
    }
  };

  const point = (e: PointerEvent) => act.current?.pointer(e.nativeEvent, INK[ink]);

  return (
    <div className={s.trayWrap} data-stage={stage}>
      <div
        ref={box}
        className={s.tray}
        data-ready={ready}
        role="application"
        aria-label="Marbling tray"
        aria-describedby="tray-help"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: an application region, driven with the arrow keys
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={point}
        onPointerMove={point}
        onPointerUp={point}
        onPointerCancel={point}
        onLostPointerCapture={point}
      >
        {/* biome-ignore lint/performance/noImgElement: the same tray as a still, shown until the ink is live */}
        <img src="/blocks/stationer/tray.webp" alt="" width={2400} height={1500} />
        <canvas ref={water} />
        <span ref={marker} className={s.marker} aria-hidden="true" />
      </div>
      <canvas ref={air} className={s.air} />
      <p id="tray-help" className={s.srOnly}>
        Arrow keys move the dropper, Enter lets a drop of ink fall, Shift with an arrow pulls the
        ink along.
      </p>
      <p className={s.srOnly} role="status">
        {said}
      </p>

      <div className={s.tools} hidden={stage === "done"} inert={stage === "laying"}>
        <fieldset className={s.inks}>
          <legend className={s.srOnly}>Ink</legend>
          {inks.map((i) => (
            <label key={i.id} title={i.name}>
              <input
                type="radio"
                name="ink"
                checked={ink === i.id}
                onChange={() => setInk(i.id)}
                aria-label={i.name}
              />
              <span style={{ "--swatch": `var(--page-${i.id})` } as CSSProperties} />
            </label>
          ))}
        </fieldset>
        <div className={s.combs}>
          {tools.map((t) => (
            <button
              key={t.id}
              type="button"
              title={t.name}
              onClick={() => {
                act.current?.use(t.id);
                setSaid(`${t.name}: done`);
              }}
            >
              <svg viewBox="0 0 28 24" aria-hidden="true">
                <path d={t.path} />
              </svg>
              <span>{t.name}</span>
            </button>
          ))}
        </div>
        <div className={s.ends}>
          <button
            type="button"
            className={s.round}
            aria-label="Undo"
            title="Undo"
            disabled={!undoable}
            onClick={() => act.current?.undo()}
          >
            <Undo2 aria-hidden />
          </button>
          <button type="button" className={s.quiet} onClick={() => act.current?.wash()}>
            Clean water
          </button>
          <button
            type="button"
            className={s.button}
            onClick={() => {
              setBought(false);
              act.current?.lay();
            }}
          >
            Lay the paper
          </button>
        </div>
      </div>

      <div ref={result} className={s.result} hidden={stage !== "done"}>
        <h2>That pattern will not happen again.</h2>
        <p>
          One tray gives one print. Yours is round a desk notebook now, A5, 144 pages. Turn it over.
        </p>
        <div>
          <button
            type="button"
            className={s.button}
            disabled={bought}
            onClick={() => {
              const src = act.current?.cover();
              if (!src) return;
              add({
                id: `own-${src.length}-${src.slice(-24)}`,
                name: "Your own tray",
                note: "Desk notebook, one of one",
                price: OWN_PRICE,
                src,
              });
              setBought(true);
              setSaid("Your notebook is in the basket");
            }}
          >
            {bought ? "In your basket" : `Add for ${pounds(OWN_PRICE)}`}
          </button>
          <button type="button" className={s.quiet} onClick={() => act.current?.refill()}>
            Fill the tray again
          </button>
        </div>
      </div>
    </div>
  );
}

/** Everything that moves. React only hears about the stage, the undo button and the first frame. */
function makeTray(
  box: HTMLDivElement,
  canvas: HTMLCanvasElement,
  air: HTMLCanvasElement,
  tell: {
    onReady: () => void;
    onHistory: (some: boolean) => void;
    onStage: (stage: Stage) => void;
  },
) {
  const g = canvas.getContext("2d");
  const a = air.getContext("2d");
  if (!g || !a) return null;
  const css = getComputedStyle(box);
  const colour = (name: string) => css.getPropertyValue(name).trim();

  let blobs: Blob[] = patterns.opening().blobs;
  let past: Blob[][] = [];
  let ratio = 1;
  let scale = 1;
  let left = 0;
  let top = 0;
  let frame = 0;
  let last = 0;
  let stage: Stage = "ink";
  let growing: Growing | null = null;
  let path: number[] = [];
  let press: { x: number; y: number; time: number; pulling: boolean; id: number } | null = null;
  let pass: { from: Blob[]; at: number; run: (t: number) => Blob[]; bar?: Comb } | null = null;
  let falls: { x: number; y: number; r: number; ink: string; at: number }[] = [];
  let sweeps = 0;
  let sheet: { print: HTMLCanvasElement; at: number; done: boolean } | null = null;
  let spin = 0;
  let speed = 0;
  let grab: { x: number; id: number } | null = null;
  let dirty = true;

  const wake = () => {
    if (!frame && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };
  const go = (next: Stage) => {
    stage = next;
    tell.onStage(next);
  };
  const remember = () => {
    past = [...past.slice(-29), blobs];
    tell.onHistory(true);
  };

  const fit = () => {
    ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(box.clientWidth * ratio);
    canvas.height = Math.round(box.clientHeight * ratio);
    air.width = Math.round(air.clientWidth * ratio);
    air.height = Math.round(air.clientHeight * ratio);
    scale = Math.max(canvas.width / TRAY.w, canvas.height / TRAY.h);
    left = (canvas.width - TRAY.w * scale) / 2;
    top = (canvas.height - TRAY.h * scale) / 2;
    dirty = true;
    wake();
  };

  /** From a place in the tray, 0 to 1 both ways, to the ink's own coordinates. */
  const inTray = (x: number, y: number) => ({
    x: (x * canvas.width - left) / scale,
    y: (y * canvas.height - top) / scale,
  });

  const settle = () => {
    if (pass) blobs = pass.run(1);
    pass = null;
    if (growing) blobs = warpAll(blobs, swell(growing.x, growing.y, growing.goal - growing.area));
    growing = null;
    for (const f of falls) blobs = drop(blobs, f.x, f.y, f.r, f.ink);
    falls = [];
    dirty = true;
  };

  const startDrop = (x: number, y: number, r: number, ink: string, held: boolean) => {
    if (growing) settle();
    if (blobs.length > MOST_DROPS) blobs = blobs.slice(-MOST_DROPS);
    remember();
    blobs = drop(blobs, x, y, 3, ink);
    growing = { x, y, area: 9, goal: r * r, held };
    if (still()) settle();
    wake();
  };

  const combFor = (tool: "wide" | "comb" | "fine"): Comb => {
    /* The visible part of the tray differs per screen, so the first tine is set from its corner. */
    const corner = inTray(0, 0);
    if (tool === "wide") {
      sweeps++;
      return sweeps % 2
        ? { way: "right", gap: 150, from: corner.y + 75, pull: 260, reach: 74, turns: true }
        : { way: "down", gap: 170, from: corner.x + 85, pull: 190, reach: 80, turns: true };
    }
    return tool === "comb"
      ? { way: "down", gap: 92, from: corner.x + 46, pull: 140, reach: 31 }
      : { way: "down", gap: 44, from: corner.x + 22, pull: 72, reach: 16 };
  };

  const use = (tool: Tool) => {
    if (stage !== "ink") return;
    settle();
    remember();
    const from = blobs;
    if (tool === "nests") {
      const a0 = inTray(0, 0);
      const a1 = inTray(1, 1);
      const cols = Math.max(2, Math.round((a1.x - a0.x) / 240));
      const rows = Math.max(2, Math.round((a1.y - a0.y) / 210));
      const spots = Array.from({ length: cols * rows }, (_, i) => ({
        x: a0.x + (((i % cols) + 0.5) * (a1.x - a0.x)) / cols,
        y: a0.y + ((Math.floor(i / cols) + 0.5) * (a1.y - a0.y)) / rows,
        late: ((i % cols) + Math.floor(i / cols)) / (cols + rows),
      }));
      const run = (t: number) => {
        const turns = spots.map(({ x, y, late }) => {
          const local = Math.min(1, Math.max(0, (t - late * 0.5) / 0.5));
          return { x, y, warp: swirl(x, y, 5.6 * ease(local), 82) };
        });
        return warpAll(from, (x, y, to) => {
          to[0] = x;
          to[1] = y;
          for (const n of turns)
            if (Math.abs(to[0] - n.x) < 200 && Math.abs(to[1] - n.y) < 200)
              n.warp(to[0], to[1], to);
        });
      };
      pass = { from, at: 0, run };
    } else {
      const c = combFor(tool);
      const upright = c.way === "down";
      const start = upright ? inTray(0, 0).y : inTray(0, 0).x;
      const end = upright ? inTray(1, 1).y : inTray(1, 1).x;
      const soft = c.pull * 3.2;
      pass = {
        from,
        at: 0,
        bar: c,
        run: (t) =>
          t >= 1
            ? skim(warpAll(from, comb(c)))
            : warpAll(from, comb(c, start - 60 + (end - start + soft + 60) * ease(t))),
      };
    }
    if (still()) settle();
    wake();
  };

  const tick = (now: number) => {
    frame = 0;
    const dt = Math.min(48, now - last);
    last = now;
    let busy = false;

    if (falls.length) {
      busy = true;
      for (const f of falls) f.at -= dt;
      const due = falls.filter((f) => f.at <= 0).slice(0, 3);
      for (const f of due) blobs = drop(blobs, f.x, f.y, f.r, f.ink);
      falls = falls.filter((f) => !due.includes(f));
      dirty = true;
    }

    if (growing) {
      busy = true;
      const n = growing;
      if (n.held) n.goal = Math.min(210 ** 2, n.goal + dt * 26);
      let more = (n.goal - n.area) * (1 - Math.exp(-dt / 70));
      const over = !n.held && n.goal - n.area < 12;
      if (over) more = n.goal - n.area;
      blobs = warpAll(blobs, swell(n.x, n.y, more));
      n.area += more;
      if (over) growing = null;
      dirty = true;
    }

    if (path.length > 2) {
      blobs = pull(blobs, path, STYLUS);
      path = path.slice(-2);
      dirty = true;
    }

    if (pass) {
      busy = true;
      pass.at += dt / PASS;
      const t = Math.min(1, pass.at);
      blobs = pass.run(t);
      dirty = true;
      if (t === 1) pass = null;
    }

    if (sheet) {
      if (!sheet.done) {
        sheet.at += dt;
        busy = true;
        if (sheet.at >= TIMES.rest) dirty = true;
        if (sheet.at >= TIMES.label) {
          sheet.done = true;
          blobs = [];
          go("done");
        }
      }
      if (!grab && Math.abs(speed) > 0.0004) {
        busy = true;
        spin += speed * dt;
        speed *= Math.exp(-dt / 420);
      }
      drawAir();
    }
    if (dirty) {
      paint(g, blobs, INK.water, scale, left, top);
      if (sheet && sheet.at >= TIMES.rest) lifted(sheet.print, sheet.at);
      if (pass?.bar) drawComb(pass.bar, pass.at);
      dirty = false;
      tell.onReady();
    }

    if (busy || dirty) wake();
  };

  /** The ink leaves with the paper. What was beside it stays a moment, then the tray is rinsed. */
  const lifted = (print: HTMLCanvasElement, at: number) => {
    const { width: w, height: h } = canvas;
    g.fillStyle = INK.water;
    g.fillRect((w - print.width) / 2, (h - print.height) / 2, print.width, print.height);
    g.globalAlpha = Math.min(1, Math.max(0, (at - TIMES.lift + 500) / 1100));
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 1;
  };

  /** The comb itself, seen from above: a bar with a pin for every tine. */
  const drawComb = (c: Comb, at: number) => {
    const upright = c.way === "down";
    const long = upright ? canvas.height : canvas.width;
    const wide = upright ? canvas.width : canvas.height;
    const front = (-0.04 + 1.12 * ease(Math.min(1, at * 1.12))) * long;
    const thick = 15 * ratio;
    g.save();
    if (!upright) g.transform(0, 1, 1, 0, 0, 0);
    g.shadowColor = colour("--page-shade");
    g.shadowBlur = 14 * ratio;
    g.shadowOffsetY = (upright ? 7 : 5) * ratio;
    g.fillStyle = colour("--page-comb");
    g.fillRect(-20, front, wide + 40, thick);
    g.shadowColor = "transparent";
    g.fillStyle = colour("--page-fg");
    const offset = ((c.from * scale + (upright ? left : top)) % (c.gap * scale)) - c.gap * scale;
    for (let x = offset; x < wide + c.gap * scale; x += c.gap * scale) {
      g.beginPath();
      g.arc(x, front + thick / 2, 2.1 * ratio, 0, 7);
      g.fill();
    }
    g.restore();
  };

  const drawAir = () => {
    if (!sheet) return;
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.clearRect(0, 0, air.width, air.height);
    const b = box.getBoundingClientRect();
    const r = air.getBoundingClientRect();
    const phone = innerWidth <= 800;
    const h = sheet.print.height;
    const scene: Scene = {
      print: sheet.print,
      w: sheet.print.width,
      h,
      x: (b.left - r.left + b.width / 2) * ratio,
      y: (b.top - r.top + b.height / 2) * ratio,
      bookX: (b.left - r.left + b.width * (phone ? 0.5 : 0.36)) * ratio,
      bookY: (b.top - r.top + b.height * 0.5) * ratio,
      bookScale: (b.height * ratio * (phone ? 0.72 : 0.78)) / h,
      colours: {
        paper: colour("--page-card"),
        edge: colour("--page-line"),
        ink: colour("--page-fg"),
        shade: colour("--page-shade"),
        font: colour("--font-display"),
      },
    };
    drawSheet(a, scene, sheet.at, spin);
  };

  /** What the paper picks up: the middle of the tray, mirrored, as every print is. */
  const lay = () => {
    if (stage !== "ink") return;
    settle();
    paint(g, blobs, INK.water, scale, left, top);
    const print = document.createElement("canvas");
    const h = Math.min(canvas.height * 0.86, (canvas.width * 0.92) / 1.52);
    print.height = Math.round(h);
    print.width = Math.round(h * 1.52);
    const p = print.getContext("2d");
    if (!p) return;
    p.translate(print.width, 0);
    p.scale(-1, 1);
    p.drawImage(canvas, -(canvas.width - print.width) / 2, -(canvas.height - print.height) / 2);
    spin = 0;
    speed = 0;
    sheet = { print, at: still() ? TIMES.label - 1 : 0, done: false };
    past = [];
    tell.onHistory(false);
    go("laying");
    wake();
  };

  const refill = () => {
    sheet = null;
    a.clearRect(0, 0, air.width, air.height);
    blobs = [];
    go("ink");
    const seed = Math.floor(Math.random() * 9999);
    falls = shower(seed, [
      { inks: ["ultramarine", "white", "vermilion", "water"], count: 26, small: 90, large: 150 },
      {
        inks: ["saffron", "turquoise", "white", "navy", "vermilion"],
        count: 44,
        small: 30,
        large: 96,
      },
    ]).map((d, i) => ({ ...d, at: 80 + i * 24 }));
    if (still()) settle();
    dirty = true;
    wake();
  };

  /* One finger or the mouse: a click is a drop, holding makes it bigger, moving pulls the ink. */
  const pointer = (e: globalThis.PointerEvent, ink: string) => {
    if (stage !== "ink") return;
    const r = canvas.getBoundingClientRect();
    const at = inTray((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    if (e.type === "pointerdown") {
      if (e.button || press) return;
      settle();
      press = { ...at, time: e.timeStamp, pulling: false, id: e.pointerId };
      const started = press;
      setTimeout(() => {
        if (press === started && !started.pulling) startDrop(started.x, started.y, 40, ink, true);
      }, 170);
      return;
    }
    if (!press || e.pointerId !== press.id) return;
    if (e.type === "pointermove") {
      if (growing?.held) return;
      if (!press.pulling) {
        if (Math.hypot(at.x - press.x, at.y - press.y) * scale < 6 * ratio) return;
        press.pulling = true;
        box.setPointerCapture(e.pointerId);
        remember();
        path = [press.x, press.y];
      }
      const n = path.length;
      const parts = Math.ceil(Math.hypot(at.x - path[n - 2], at.y - path[n - 1]) / STEP);
      const [x0, y0] = path.slice(-2);
      for (let k = 1; k <= parts; k++)
        path.push(x0 + ((at.x - x0) * k) / parts, y0 + ((at.y - y0) * k) / parts);
      wake();
      return;
    }
    if (growing) {
      growing.held = false;
      growing.goal = Math.max(growing.area, 40 * 40);
    } else if (!press.pulling && e.type === "pointerup")
      startDrop(press.x, press.y, 56, ink, false);
    press = null;
    wake();
  };

  /* The finished notebook can be turned by hand. */
  const turnStart = (e: globalThis.PointerEvent) => {
    if (stage !== "done" || grab) return;
    grab = { x: e.clientX, id: e.pointerId };
    speed = 0;
    air.setPointerCapture(e.pointerId);
  };
  let turnedAt = 0;
  const turnMove = (e: globalThis.PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return;
    const by = (e.clientX - grab.x) * 0.009;
    speed = speed * 0.5 + (by / Math.max(8, e.timeStamp - turnedAt)) * 0.5;
    turnedAt = e.timeStamp;
    grab.x = e.clientX;
    spin += by;
    wake();
  };
  const turnEnd = (e: globalThis.PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return;
    grab = null;
    if (still() || e.timeStamp - turnedAt > 80) speed = 0;
    wake();
  };
  air.addEventListener("pointerdown", turnStart);
  air.addEventListener("pointermove", turnMove);
  air.addEventListener("pointerup", turnEnd);
  air.addEventListener("pointercancel", turnEnd);

  const size = new ResizeObserver(fit);
  size.observe(box);
  document.addEventListener("visibilitychange", wake);

  return {
    pointer,
    use,
    lay,
    refill,
    undo: () => {
      settle();
      const before = past.pop();
      if (before) blobs = before;
      tell.onHistory(past.length > 0);
      dirty = true;
      wake();
    },
    wash: () => {
      settle();
      remember();
      blobs = [];
      dirty = true;
      wake();
    },
    dropAt: (at: { x: number; y: number }, ink: string) => {
      const p = inTray(at.x, at.y);
      settle();
      startDrop(p.x, p.y, 56, ink, false);
    },
    pullTo: (from: { x: number; y: number }, to: { x: number; y: number }) => {
      settle();
      remember();
      const p = inTray(from.x, from.y);
      const q = inTray(to.x, to.y);
      path = Array.from({ length: 9 }, (_, i) => [
        p.x + ((q.x - p.x) * i) / 8,
        p.y + ((q.y - p.y) * i) / 8,
      ]).flat();
      wake();
    },
    /** The front cover as a small picture for the basket. */
    cover: () => {
      if (!sheet) return "";
      const small = document.createElement("canvas");
      small.width = 180;
      small.height = 252;
      const { print } = sheet;
      const w = print.width * 0.464;
      small.getContext("2d")?.drawImage(print, print.width - w, 0, w, print.height, 0, 0, 180, 252);
      return small.toDataURL("image/jpeg", 0.85);
    },
    stop: () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      document.removeEventListener("visibilitychange", wake);
      air.removeEventListener("pointerdown", turnStart);
      air.removeEventListener("pointermove", turnMove);
      air.removeEventListener("pointerup", turnEnd);
      air.removeEventListener("pointercancel", turnEnd);
    },
  };
}
