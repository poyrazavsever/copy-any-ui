"use client";

import { useEffect, useRef } from "react";
import type { Kind } from "./data";
import s from "./logistics.module.css";

type Box = { kind: Kind; x: number; y: number; gone: number };
const H = 46;
const LONG = 208;
const SHORT = 102;
/** World size; the canvas scales it to fit. */
const VIEW = { w: 900, h: 600 };
const DECK = { x: 372, y: 452 };
const TRUCK = { x: 128, y: 452 };
const RAIL = 74;

const widthOf = (k: Kind) => (k === "20" ? SHORT : LONG);
function slot(kind: Kind, i: number) {
  const perRow = kind === "20" ? 4 : 2;
  const col = i % perRow;
  return {
    x: DECK.x + col * (kind === "20" ? SHORT + 4 : LONG + 4) + widthOf(kind) / 2,
    y: DECK.y - Math.floor(i / perRow) * (H + 1),
  };
}

function paintBox(
  c: CanvasRenderingContext2D,
  w: number,
  tone: string[],
  cold: boolean,
  font: string,
) {
  const [base, dark, light, ink] = tone;
  c.fillStyle = base;
  c.fillRect(0, 0, w, H);
  for (let x = 5; x < w - 6; x += 6) {
    c.fillStyle = dark;
    c.fillRect(x, 4, 2, H - 9);
    c.fillStyle = light;
    c.fillRect(x + 3, 4, 1.2, H - 9);
  }
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "rgba(255,255,255,.2)");
  g.addColorStop(0.4, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(4,24,36,.3)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, H);
  c.fillStyle = dark;
  c.fillRect(0, 0, w, 3.5);
  c.fillRect(0, H - 5, w, 5);
  c.fillRect(0, 0, 4, H);
  c.fillRect(w - 4, 0, 4, H);
  c.fillStyle = "rgba(6,26,38,.6)";
  for (const [x, y] of [
    [0, 0],
    [w - 7, 0],
    [0, H - 5],
    [w - 7, H - 5],
  ])
    c.fillRect(x, y, 7, 5);
  if (cold) {
    c.fillStyle = "#c9d3d6";
    c.fillRect(w - 34, 5, 28, H - 11);
    c.fillStyle = "#5f7480";
    for (let y = 9; y < H - 12; y += 4) c.fillRect(w - 31, y, 22, 1.6);
  }
  c.fillStyle = ink;
  c.font = `700 ${w > 150 ? 19 : 15}px ${font}`;
  c.textBaseline = "middle";
  c.fillText("fairlead", 15, H / 2 + 0.5);
}

const TONES: Record<string, string[]> = {
  hot: ["#ea5a26", "#bb3f14", "#f98354", "#fff4ec"],
  cold: ["#eef2f2", "#c3cfd2", "#ffffff", "#0d4a63"],
  navy: ["#1c5672", "#123f56", "#2f7190", "rgba(255,255,255,0)"],
  sea: ["#3b8b91", "#2a6c73", "#5aa7ab", "rgba(255,255,255,0)"],
};

/** A quay crane that keeps the ship's bay equal to the quote: it loads what is missing and lifts off what is not. */
export function Crane({ kind, count }: { kind: Kind; count: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const want = useRef({ kind, count });
  want.current = { kind, count };

  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !c) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const placed: Box[] = [];
    const leaving: Box[] = [];
    // trolley x, spreader y (its underside), their speeds, cable swing
    const k = { x: 300, y: 190, vx: 0, vy: 0, a: 0, va: 0 };
    let held: Kind | null = null;
    // two boxes are already aboard when the page opens
    for (let i = 0; i < want.current.count - 1; i++)
      placed.push({ kind: want.current.kind, gone: 0, ...slot(want.current.kind, i) });
    let job: "load" | "unload" | null = null;
    let step = 0;
    let truck = -260;
    let truckBox: Kind | null = null;
    let raf = 0;
    let last = 0;
    let seen = false;
    let scale = 1;
    let shift = 0;
    let dpr = 1;
    let font = getComputedStyle(canvas).fontFamily;
    // boxes and the parts that never move are painted once and stamped every frame
    const stamps = new Map<string, HTMLCanvasElement>();
    const layer = document.createElement("canvas");
    const front = document.createElement("canvas");
    const drawBox = (
      to: CanvasRenderingContext2D,
      w: number,
      tone: keyof typeof TONES,
      cold: boolean,
    ) => {
      const id = `${w}${tone}`;
      let stamp = stamps.get(id);
      if (!stamp) {
        stamp = document.createElement("canvas");
        const k = scale * dpr;
        stamp.width = Math.ceil(w * k);
        stamp.height = Math.ceil(H * k);
        const q = stamp.getContext("2d");
        if (q) {
          q.scale(k, k);
          paintBox(q, w, TONES[tone], cold, font);
        }
        stamps.set(id, stamp);
      }
      to.drawImage(stamp, 0, 0, w, H);
    };
    let water: CanvasPattern | null = null;
    const photo = new Image();
    photo.src = "/blocks/logistics/sea.webp";
    const harbour = new Image();
    harbour.src = "/blocks/logistics/horizon.webp";
    harbour.onload = () => {
      paint();
      draw();
    };
    photo.onload = () => {
      water = c.createPattern(photo, "repeat");
      water?.setTransform(new DOMMatrix().scale(0.5, 0.34));
      paint();
      draw();
    };

    const size = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = r.width * dpr;
      canvas.height = r.height * dpr;
      scale = Math.min(r.width / VIEW.w, r.height / VIEW.h);
      shift = (r.width - VIEW.w * scale) / 2;
      if (r.height / scale > VIEW.h + 40) scale = r.width / VIEW.w;
      paint();
      draw();
    };

    const settle = () => {
      const w = want.current;
      placed.length = 0;
      for (let i = 0; i < w.count; i++) placed.push({ kind: w.kind, gone: 0, ...slot(w.kind, i) });
      held = null;
      job = null;
      truckBox = null;
      k.a = 0;
    };

    /** Speed-limited move with a soft stop; returns true on arrival. */
    const go = (tx: number, ty: number, dt: number, rush: number) => {
      const move = (p: number, v: number, t: number, max: number) => {
        const d = t - p;
        const goal = Math.sign(d) * Math.min(max, Math.sqrt(2 * max * 3 * Math.abs(d)));
        const nv = v + Math.max(-max * 7 * dt, Math.min(max * 7 * dt, goal - v));
        return Math.abs(d) < 3 && Math.abs(nv) < 220 ? [t, 0] : [p + nv * dt, nv];
      };
      const before = k.vx;
      [k.x, k.vx] = move(k.x, k.vx, tx, 820 * rush);
      [k.y, k.vy] = move(k.y, k.vy, ty, 700 * rush);
      k.va += -(k.vx - before) * 0.0011;
      return k.x === tx && k.y === ty;
    };

    const advance = (dt: number) => {
      const w = want.current;
      if (still.matches) settle();
      else {
        // a new size clears the bay at once, the crane then loads the new boxes
        if (placed.some((b) => b.kind !== w.kind)) {
          leaving.push(...placed.splice(0));
          if (job === "unload") job = null;
        }
        for (const b of leaving) b.gone += dt * 2.6;
        while (leaving[0]?.gone >= 1) leaving.shift();
        const gap = Math.abs(w.count - placed.length);
        const rush = 1 + Math.min(1.3, gap * 0.24);
        if (!job) {
          if (placed.length < w.count) job = "load";
          else if (placed.length > w.count) job = "unload";
          step = 0;
        }
        const ty = (y: number) => y - H;
        const high = 210;
        // once the load clears the stack the trolley may set off, no need to hoist all the way
        const rows = Math.floor(Math.max(placed.length, w.count) / (w.kind === "20" ? 4 : 2)) + 1;
        const clear = k.y < DECK.y - H - rows * (H + 1) - 12;
        if (job === "load") {
          if (step === 0) {
            truckBox = held ? truckBox : w.kind;
            if (held) step = 3;
            else if (go(TRUCK.x, high, dt, rush) && truck > -2) step = 1;
          } else if (step === 1) {
            if (truckBox !== w.kind) truckBox = w.kind;
            if (go(TRUCK.x, ty(TRUCK.y), dt, rush)) {
              held = truckBox;
              truckBox = null;
              step = 2;
            }
          } else if (step === 2) {
            if (go(TRUCK.x, high - 40, dt, rush) || clear) step = 3;
          } else if (step === 3) {
            // the order changed while the box was in the air
            if (held !== w.kind) held = w.kind;
            if (placed.length >= w.count) step = 6;
            else {
              const at = slot(w.kind, placed.length);
              if (go(at.x, high - 40, dt, rush)) step = 4;
            }
          } else if (step === 4) {
            if (held !== w.kind || placed.length >= w.count) step = 3;
            else {
              const at = slot(w.kind, placed.length);
              if (go(at.x, ty(at.y), dt, rush)) {
                placed.push({ kind: w.kind, gone: 0, ...at });
                held = null;
                step = 5;
              }
            }
          } else if (step === 5) {
            if (go(k.x, high, dt, rush) || clear) job = null;
          } else if (go(TRUCK.x, ty(TRUCK.y), dt, rush)) {
            truckBox = held;
            held = null;
            job = null;
          }
        } else if (job === "unload") {
          const top = placed[placed.length - 1];
          if (step === 0) {
            if (placed.length <= w.count || !top) job = null;
            else if (go(top.x, high, dt, rush)) step = 1;
          } else if (step === 1) {
            if (go(top.x, ty(top.y), dt, rush)) {
              held = top.kind;
              placed.pop();
              step = 2;
            }
          } else if (step === 2) {
            if (go(k.x, high - 40, dt, rush) || clear) step = 3;
          } else if (go(TRUCK.x, high - 40, dt, rush)) step = 4;
          if (step === 4) {
            leaving.push({ kind: held ?? w.kind, x: k.x, y: k.y + H, gone: 0 });
            held = null;
            job = null;
          }
        } else go(300, 190, dt, 0.5);
        const need = placed.length < w.count || truckBox;
        truck += ((need ? 0 : -330) - truck) * Math.min(1, dt * 5);
        if (need && truck > -3) truck = 0;
        k.va += -k.a * 26 * dt;
        k.va *= 1 - 2.2 * dt;
        k.a += k.va * dt;
      }
    };
    const tick = (now: number) => {
      raf = 0;
      // slow frames are cut into small steps, so the crane keeps its pace on any machine
      const passed = Math.min(0.25, (now - last) / 1000 || 0.016);
      last = now;
      const parts = Math.ceil(passed / 0.02);
      for (let i = 0; i < parts; i++) advance(passed / parts);
      draw();
      const idle =
        !job && !leaving.length && !held && Math.abs(k.a) < 0.002 && k.x === 300 && k.y === 190;
      if (seen && !still.matches && !(idle && truck < -325)) raf = requestAnimationFrame(tick);
    };

    const box = (b: { kind: Kind; x: number; y: number }) => {
      const w = widthOf(b.kind);
      c.save();
      c.translate(b.x - w / 2, b.y - H);
      drawBox(c, w, b.kind === "cold" ? "cold" : "hot", b.kind === "cold");
      c.restore();
    };

    function world(to: CanvasRenderingContext2D) {
      const drop = (canvas?.height ?? 0) / dpr / scale - VIEW.h;
      to.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * shift, dpr * scale * drop);
    }

    function paint() {
      if (!canvas?.width || !canvas.height) return;
      stamps.clear();
      for (const l of [layer, front]) {
        l.width = canvas.width;
        l.height = canvas.height;
      }
      const L = -shift / scale;
      const R = VIEW.w + shift / scale;
      const back = layer.getContext("2d");
      const fore = front.getContext("2d");
      if (back) {
        // sky, then a hazy harbour that dissolves upwards into it
        const { width: w, height: h } = layer;
        const haze = document.createElement("canvas");
        const strip = Math.round(h * 0.36);
        haze.width = w;
        haze.height = strip;
        const z = haze.getContext("2d");
        if (z && harbour.naturalWidth) {
          z.drawImage(harbour, -strip * 1.6, 0, (strip * 1800) / 196, strip);
          const fade = z.createLinearGradient(0, 0, 0, strip);
          fade.addColorStop(0.04, "transparent");
          fade.addColorStop(0.42, "#000");
          z.globalCompositeOperation = "destination-in";
          z.fillStyle = fade;
          z.fillRect(0, 0, w, strip);
        }
        const sky = back.createLinearGradient(0, 0, 0, h * 0.7);
        const tone = getComputedStyle(canvas);
        sky.addColorStop(0, tone.getPropertyValue("--sky-1").trim());
        sky.addColorStop(1, tone.getPropertyValue("--sky-2").trim());
        back.fillStyle = sky;
        back.fillRect(0, 0, w, h);
        back.globalAlpha = 0.5;
        back.drawImage(haze, 0, h * 0.5);
        back.globalAlpha = 1;
        world(back);
        paintBack(back, L, R);
      }
      if (fore) {
        world(fore);
        paintFront(fore, L, R);
      }
    }

    function paintBack(c: CanvasRenderingContext2D, L: number, R: number) {
      // gantry: far side darker, near side lit from the left
      const steel = (x: number, y: number, w: number, h: number, back = false) => {
        const g = c.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, back ? "#9c3a17" : "#f06a37");
        g.addColorStop(0.5, back ? "#8b3213" : "#df4f20");
        g.addColorStop(1, back ? "#7a2a0f" : "#a83a14");
        c.fillStyle = g;
        c.fillRect(x, y, w, h);
      };
      const tie = (pts: number[][], w: number, tone: string) => {
        c.strokeStyle = tone;
        c.lineWidth = w;
        c.beginPath();
        pts.forEach(([x, y], i) => {
          if (i) c.lineTo(x, y);
          else c.moveTo(x, y);
        });
        c.stroke();
      };
      steel(66, RAIL + 6, 9, 396, true);
      steel(272, RAIL + 6, 9, 396, true);
      tie(
        [
          [70, 330],
          [276, 176],
        ],
        5,
        "#8b3213",
      );
      tie(
        [
          [222, -80],
          [30, RAIL - 12],
        ],
        6,
        "#d84c1f",
      );
      tie(
        [
          [222, -80],
          [480, RAIL - 12],
        ],
        4,
        "#d84c1f",
      );
      tie(
        [
          [222, -80],
          [860, RAIL - 12],
        ],
        4,
        "#d84c1f",
      );
      steel(243, -80, 15, 160);
      steel(243, RAIL, 17, 402);
      steel(30, RAIL, 17, 402);
      steel(30, 330, 230, 13);
      tie(
        [
          [47, 326],
          [243, 150],
        ],
        7,
        "#d84c1f",
      );
      // ladder up the front leg
      c.fillStyle = "#7a2a0f";
      for (let y = 160; y < 470; y += 9) c.fillRect(262, y, 8, 1.6);
      c.fillRect(269, 150, 1.6, 320);
      // boom: two chords with a lattice between them
      c.fillStyle = "#a83a14";
      c.fillRect(L, RAIL - 30, R - L, 5);
      c.strokeStyle = "#a83a14";
      c.lineWidth = 2;
      c.beginPath();
      for (let x = Math.floor(L / 24) * 24; x < R; x += 24) {
        c.moveTo(x, RAIL - 12);
        c.lineTo(x + 12, RAIL - 27);
        c.lineTo(x + 24, RAIL - 12);
      }
      c.stroke();
      const boom = c.createLinearGradient(0, RAIL - 14, 0, RAIL + 7);
      boom.addColorStop(0, "#f47341");
      boom.addColorStop(0.55, "#df4f20");
      boom.addColorStop(1, "#8b3213");
      c.fillStyle = boom;
      c.fillRect(L, RAIL - 14, R - L, 20);
      // machine house
      c.fillStyle = "#e9f0ef";
      c.fillRect(96, RAIL - 62, 104, 48);
      c.fillStyle = "#c3d2d3";
      c.fillRect(96, RAIL - 22, 104, 8);
      c.fillStyle = "#2b6476";
      for (const x of [108, 132, 156]) c.fillRect(x, RAIL - 52, 16, 14);
      // neighbours already on board
      for (let q = 0; q < 2; q++)
        for (let i = 0; i < 4 - q; i++) {
          c.save();
          c.translate(DECK.x + (2 + q) * (LONG + 4) + 14, DECK.y - H - i * (H + 1));
          drawBox(c, LONG, (i + q) % 2 ? "sea" : "navy", false);
          c.restore();
        }
      // hull
      const side = c.createLinearGradient(0, DECK.y, 0, 566);
      side.addColorStop(0, "#17607c");
      side.addColorStop(0.25, "#0f4f69");
      side.addColorStop(1, "#093646");
      c.fillStyle = side;
      c.beginPath();
      c.moveTo(R + 4, DECK.y);
      c.lineTo(346, DECK.y);
      c.quadraticCurveTo(334, DECK.y, 335, DECK.y + 14);
      c.lineTo(350, 700);
      c.lineTo(R + 4, 700);
      c.fill();
      c.fillStyle = "#b63f15";
      c.fillRect(344, 543, R - 340, 14);
      c.strokeStyle = "rgba(255,255,255,.07)";
      c.lineWidth = 1;
      c.beginPath();
      for (let x = 420; x < R; x += 76) {
        c.moveTo(x, DECK.y + 4);
        c.lineTo(x, 543);
      }
      c.stroke();
      c.fillStyle = "#eef3f2";
      c.fillRect(340, DECK.y - 3, R - 336, 4);
      c.font = `800 46px ${font}`;
      c.textBaseline = "middle";
      c.fillStyle = "#e7efee";
      c.fillText("FAIRLEAD", 400, DECK.y + 48);
    }

    function paintFront(c: CanvasRenderingContext2D, L: number, R: number) {
      // quay wall
      const wall = c.createLinearGradient(0, TRUCK.y + 22, 0, 620);
      wall.addColorStop(0, "#b9c4c3");
      wall.addColorStop(0.1, "#9aa8a8");
      wall.addColorStop(1, "#5f7276");
      c.fillStyle = wall;
      c.fillRect(L, TRUCK.y + 22, 316 - L, 300);
      c.fillStyle = "#dfe6e3";
      c.fillRect(L, TRUCK.y + 20, 316 - L, 5);
      c.fillStyle = "rgba(10,40,52,.22)";
      for (let x = 316 - 92; x > L; x -= 92) c.fillRect(x, TRUCK.y + 25, 1.5, 300);
      c.fillStyle = "#f4c35c";
      for (let x = 300; x > L; x -= 36) c.fillRect(x - 18, TRUCK.y + 25, 18, 5);
      c.fillStyle = "#12262e";
      for (const y of [490, 524]) {
        c.beginPath();
        c.roundRect(316, y, 14, 24, 4);
        c.fill();
      }
      c.beginPath();
      c.roundRect(296, TRUCK.y + 9, 12, 12, 3);
      c.fill();
      // water in front of the hull
      c.fillStyle = water ?? "#2f8089";
      c.fillRect(316, 556, R - 312, 160);
      const g = c.createLinearGradient(0, 554, 0, 612);
      g.addColorStop(0, "rgba(5,40,50,.55)");
      g.addColorStop(0.4, "rgba(5,40,50,.12)");
      g.addColorStop(1, "rgba(5,40,50,.1)");
      c.fillStyle = g;
      c.fillRect(316, 556, R - 312, 160);
    }

    function draw() {
      if (!c || !canvas?.width || !canvas.height) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(layer, 0, 0);
      world(c);
      // truck
      c.save();
      c.translate(truck, 0);
      c.fillStyle = "#163847";
      c.fillRect(TRUCK.x - 108, TRUCK.y, 232, 7);
      c.fillStyle = "#f4c35c";
      c.beginPath();
      c.roundRect(TRUCK.x + 112, TRUCK.y - 48, 44, 58, [5, 12, 3, 3]);
      c.fill();
      c.fillStyle = "#1c4557";
      c.fillRect(TRUCK.x + 132, TRUCK.y - 40, 20, 20);
      c.fillStyle = "#10262f";
      for (const x of [-88, -64, 84, 136]) {
        c.beginPath();
        c.arc(TRUCK.x + x, TRUCK.y + 12, 10.5, 0, 7);
        c.fill();
      }
      if (truckBox) box({ kind: truckBox, x: TRUCK.x, y: TRUCK.y });
      c.restore();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(front, 0, 0);
      world(c);
      for (const b of placed) box(b);
      for (const b of leaving) {
        c.globalAlpha = Math.max(0, 1 - b.gone);
        box({ ...b, y: b.y - b.gone * 26 });
        c.globalAlpha = 1;
      }
      // trolley, cables, spreader
      c.fillStyle = "#163847";
      c.fillRect(k.x - 30, RAIL - 2, 60, 13);
      c.save();
      c.translate(k.x, RAIL + 10);
      c.rotate(k.a);
      const len = k.y - RAIL - 10;
      const w = held ? widthOf(held) : widthOf(want.current.kind);
      c.strokeStyle = "#24505f";
      c.lineWidth = 1.6;
      c.beginPath();
      for (const q of [-1, 1]) {
        c.moveTo(q * 22, 0);
        c.lineTo(q * w * 0.3, len - 9);
      }
      c.stroke();
      c.fillStyle = "#f4c35c";
      c.fillRect(-w / 2, len - 9, w, 7);
      c.fillRect(-w * 0.18, len - 16, w * 0.36, 8);
      if (held) {
        c.translate(-w / 2, len);
        drawBox(c, w, held === "cold" ? "cold" : "hot", held === "cold");
      }
      c.restore();
    }

    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    canvas.addEventListener("order", wake);
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(canvas);
    document.fonts.ready.then(() => {
      font = getComputedStyle(canvas).fontFamily;
      paint();
      draw();
    });
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("order", wake);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a changed order wakes the crane
  useEffect(() => {
    ref.current?.dispatchEvent(new Event("order"));
  }, [kind, count]);

  return (
    <canvas
      ref={ref}
      className={s.crane}
      role="img"
      aria-label="A quay crane loading your containers onto the ship"
    />
  );
}
