"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./course.module.css";
import type { Game } from "./data";

type Say = (text: string) => void;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Pointer position in the units of the svg's own viewBox. */
function place(e: PointerEvent<SVGSVGElement>) {
  const m = e.currentTarget.getScreenCTM();
  if (!m) return { x: 0, y: 0 };
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
}

/* ---------- one circle, or one straight stroke ---------- */
function Draw({ shape, say }: { shape: "circle" | "stroke"; say: Say }) {
  const [pts, setPts] = useState<{ x: number; y: number }[]>([]);
  const [ideal, setIdeal] = useState<{ x: number; y: number; r: number } | null>(null);
  const live = useRef(false);

  const finish = () => {
    if (!live.current) return;
    live.current = false;
    if (pts.length < 12) {
      setPts([]);
      say("Too short to judge. Go again, bigger.");
      return;
    }
    if (shape === "circle") {
      const xs = pts.map((p) => p.x);
      const ys = pts.map((p) => p.y);
      const x = (Math.min(...xs) + Math.max(...xs)) / 2;
      const y = (Math.min(...ys) + Math.max(...ys)) / 2;
      const rs = pts.map((p) => Math.hypot(p.x - x, p.y - y));
      const r = rs.reduce((a, b) => a + b, 0) / rs.length;
      const off = rs.reduce((a, b) => a + Math.abs(b - r), 0) / rs.length / r;
      const gap =
        Math.hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y) / r;
      const score = Math.round(clamp(100 - off * 260 - Math.max(0, gap - 0.15) * 40, 1, 100));
      setIdeal({ x, y, r });
      say(
        `${score} out of 100. ${
          score > 88
            ? "Steady. The orange one is the machine's."
            : score > 65
              ? "A good potato. Tilda draws twenty before breakfast."
              : "Look where you are going, not at the tip."
        }`,
      );
    } else {
      const off = pts.reduce((a, p) => a + Math.abs(p.x - 300), 0) / pts.length;
      const long = Math.abs(pts[pts.length - 1].y - pts[0].y);
      setIdeal({ x: 300, y: 0, r: 0 });
      say(
        long < 170
          ? "Straight so far, but take it all the way down."
          : off < 5
            ? "That could hang in a window. Same again, forty times."
            : `${Math.round(off / 3)} mm off the guide. Pull towards your belly button.`,
      );
    }
  };

  return (
    <svg
      viewBox="0 0 600 360"
      className={s.paper}
      role="img"
      aria-label={
        shape === "circle"
          ? "Sheet of paper. Draw a circle here."
          : "Sheet of paper with a guide line."
      }
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        live.current = true;
        setIdeal(null);
        setPts([place(e)]);
      }}
      onPointerMove={(e) => {
        if (!live.current) return;
        const p = place(e);
        setPts((l) => [...l, p]);
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
    >
      {shape === "stroke" && <path className={s.guide} d="M300 40v280" />}
      {!pts.length &&
        (shape === "circle" ? (
          <circle className={s.hint} cx="300" cy="180" r="120" />
        ) : (
          <path className={s.hint} d="M284 44l16-14 16 14" />
        ))}
      {ideal && ideal.r > 0 && <circle className={s.ideal} cx={ideal.x} cy={ideal.y} r={ideal.r} />}
      <polyline
        className={shape === "circle" ? s.pencil : s.brush}
        points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}
      />
    </svg>
  );
}

/* ---------- kerning ---------- */
const word = "WAVY";
const start = [0, 0.16, -0.06, 0];

function Kern({ say }: { say: Say }) {
  const [shift, setShift] = useState(start);
  const [done, setDone] = useState(false);
  const [best, setBest] = useState([0, -0.1, -0.2, -0.3]);
  const box = useRef<HTMLDivElement>(null);
  const grab = useRef<{ x: number; from: number } | null>(null);

  /** The font knows the right answer: measure the word with and without its own kerning. */
  useEffect(() => {
    const el = box.current;
    const c = document.createElement("canvas").getContext("2d");
    if (!el || !c) return;
    const css = getComputedStyle(el);
    c.font = `${css.fontWeight} 100px ${css.fontFamily}`;
    const plain = [...word].map((l) => c.measureText(l).width);
    setBest(
      [...word].map((_, i) => {
        const kerned = c.measureText(word.slice(0, i + 1)).width - plain[i];
        return (kerned - plain.slice(0, i).reduce((a, b) => a + b, 0)) / 100;
      }),
    );
  }, []);

  const set = (i: number, v: number) => {
    setDone(false);
    setShift((l) => l.map((o, k) => (k === i ? clamp(v, -0.6, 0.4) : o)));
  };
  const check = () => {
    setDone(true);
    const off = [1, 2, 3].reduce((a, i) => a + Math.abs(shift[i] - best[i]), 0) / 3;
    say(
      off < 0.025
        ? "Even all the way. You have the eye."
        : off < 0.07
          ? "Close. The orange ghost shows how the type designer spaced it."
          : "Squint until the letters turn grey, then look at the light between them.",
    );
  };

  return (
    <div className={s.kern}>
      <div ref={box} className={s.word}>
        {[...word].map((l, i) => (
          <span key={l} className={s.slot}>
            {done && (
              <i aria-hidden="true" style={{ transform: `translateX(${best[i]}em)` }}>
                {l}
              </i>
            )}
            <button
              type="button"
              disabled={i === 0}
              aria-label={`Letter ${l}, move with the arrow keys`}
              style={{ transform: `translateX(${shift[i]}em)` }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                grab.current = { x: e.clientX, from: shift[i] };
              }}
              onPointerMove={(e) => {
                const size = Number.parseFloat(getComputedStyle(e.currentTarget).fontSize);
                if (grab.current) set(i, grab.current.from + (e.clientX - grab.current.x) / size);
              }}
              onPointerUp={() => {
                grab.current = null;
              }}
              onPointerCancel={() => {
                grab.current = null;
              }}
              onKeyDown={(e) => {
                const d = e.key === "ArrowLeft" ? -0.01 : e.key === "ArrowRight" ? 0.01 : 0;
                if (d) {
                  e.preventDefault();
                  set(i, shift[i] + d);
                }
              }}
            >
              {l}
            </button>
          </span>
        ))}
      </div>
      <button type="button" className={s.check} onClick={check}>
        Check my spacing
      </button>
    </div>
  );
}

/* ---------- three tubes ---------- */
const tubes = [
  { name: "Yellow", rgb: [250, 205, 40] },
  { name: "Red", rgb: [214, 48, 44] },
  { name: "Blue", rgb: [36, 84, 168] },
];
const goal = [6, 1, 3];

/** Weighted geometric mean: closer to how pigments darken each other than a plain average. */
function mixed(parts: number[]) {
  const sum = parts.reduce((a, b) => a + b, 0);
  if (!sum) return [247, 244, 238];
  return [0, 1, 2].map((c) =>
    Math.round(Math.exp(tubes.reduce((a, t, i) => a + (parts[i] / sum) * Math.log(t.rgb[c]), 0))),
  );
}
const css = (c: number[]) => `rgb(${c.join(" ")})`;

function Mix({ say }: { say: Say }) {
  const [parts, setParts] = useState([3, 2, 0]);
  const set = (i: number, v: number) => {
    const next = parts.map((p, k) => (k === i ? v : p));
    setParts(next);
    const a = mixed(next);
    const off = Math.hypot(...mixed(goal).map((g, c) => g - a[c]));
    say(
      off < 9
        ? "There it is. Olive, the colour of every hedge in November."
        : off < 34
          ? "Very near. One small drop of something."
          : next[1] > next[2]
            ? "Too warm. Ease off the red."
            : "Keep going. Yellow does most of the work.",
    );
  };
  return (
    <div className={s.mix}>
      <svg viewBox="0 0 420 220" role="img" aria-label="Two paint blots: the target and your mix">
        <path
          fill={css(mixed(goal))}
          d="M28 108C22 44 84 16 140 30s98 34 88 92-66 84-122 74S34 164 28 108Z"
        />
        <path
          fill={css(mixed(parts))}
          d="M190 116c-2-52 40-96 104-92s110 36 102 96-54 78-112 78-92-32-94-82Z"
          className={s.blot}
        />
      </svg>
      <div className={s.tubes}>
        {tubes.map((t, i) => (
          <label key={t.name}>
            {t.name}
            <input
              type="range"
              min={0}
              max={8}
              value={parts[i]}
              style={{ accentColor: css(t.rgb) }}
              onChange={(e) => set(i, Number(e.target.value))}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

/* ---------- framing ---------- */
const SIZE = 0.62;
const subject = { x: 0.47, y: 0.62 };

function Crop({ say }: { say: Say }) {
  const [at, setAt] = useState({ x: 0.16, y: 0.3 });
  const grab = useRef<{ x: number; y: number; from: typeof at } | null>(null);

  const move = (x: number, y: number) => {
    const next = { x: clamp(x, 0, 1 - SIZE), y: clamp(y, 0, 1 - SIZE) };
    setAt(next);
    return next;
  };
  const judge = (p: typeof at) => {
    const u = (subject.x - p.x) / SIZE;
    const v = (subject.y - p.y) / SIZE;
    const du = Math.min(Math.abs(u - 1 / 3), Math.abs(u - 2 / 3));
    const dv = Math.min(Math.abs(v - 1 / 3), Math.abs(v - 2 / 3));
    if (du < 0.05 && dv < 0.07)
      say(
        u < 0.5 ? "Yes. The strap leads out to the right." : "Good. Now try it on the other side.",
      );
    else if (du >= 0.05)
      say(
        Math.abs(u - 0.5) < 0.1 ? "Dead centre, like a passport. Slide it." : "Nearly on the line.",
      );
    else say("Side to side is right. Now up or down a little.");
  };
  const key = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      e.key
    ];
    if (!d) return;
    e.preventDefault();
    judge(move(at.x + d[0] * 0.02, at.y + d[1] * 0.02));
  };

  return (
    <div className={s.crop}>
      {/* biome-ignore lint/performance/noImgElement: fixed local asset */}
      <img
        src="/blocks/course/crop.webp"
        width={1200}
        height={800}
        alt="A box camera on a white table"
      />
      <button
        type="button"
        className={s.frame}
        aria-label="Picture frame, move with the arrow keys"
        style={{
          left: `${at.x * 100}%`,
          top: `${at.y * 100}%`,
          width: `${SIZE * 100}%`,
          height: `${SIZE * 100}%`,
        }}
        onKeyDown={key}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          grab.current = { x: e.clientX, y: e.clientY, from: at };
        }}
        onPointerMove={(e) => {
          const g = grab.current;
          const r = e.currentTarget.parentElement?.getBoundingClientRect();
          if (g && r)
            move(g.from.x + (e.clientX - g.x) / r.width, g.from.y + (e.clientY - g.y) / r.height);
        }}
        onPointerUp={() => {
          if (grab.current) judge(at);
          grab.current = null;
        }}
        onPointerCancel={() => {
          grab.current = null;
        }}
      />
    </div>
  );
}

/* ---------- lino ---------- */
const N = 9;
const first = [20, 28, 29, 30, 36, 37, 38, 39, 40, 47, 56, 65];

function Lino({ say }: { say: Say }) {
  const [cut, setCut] = useState<Set<number>>(() => new Set(first));
  const [print, setPrint] = useState<number[] | null>(null);
  const live = useRef(false);

  const carve = (e: PointerEvent<SVGSVGElement>) => {
    const p = place(e);
    const x = Math.floor(p.x / 10);
    const y = Math.floor(p.y / 10);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    setCut((c) => (c.has(y * N + x) ? c : new Set(c).add(y * N + x)));
  };
  return (
    <div className={s.lino}>
      <svg
        viewBox={`0 0 ${N * 10} ${N * 10}`}
        className={s.block}
        role="img"
        aria-label="Lino block. Drag across it to carve."
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          live.current = true;
          carve(e);
        }}
        onPointerMove={(e) => live.current && carve(e)}
        onPointerUp={() => {
          live.current = false;
        }}
        onPointerCancel={() => {
          live.current = false;
        }}
      >
        {[...cut].map((i) => (
          <circle key={i} cx={(i % N) * 10 + 5} cy={Math.floor(i / N) * 10 + 5} r="5.4" />
        ))}
      </svg>
      <div className={s.press}>
        <button
          type="button"
          className={s.check}
          onClick={() => {
            setPrint([...cut]);
            say("It prints backwards. Everybody finds out this way.");
          }}
        >
          Pull a print
        </button>
        <button
          type="button"
          className={s.plain}
          onClick={() => {
            setCut(new Set());
            setPrint(null);
            say("Fresh block. Start with something simple.");
          }}
        >
          New block
        </button>
      </div>
      <div className={s.sheet}>
        {print && (
          <svg
            key={print.length}
            viewBox={`0 0 ${N * 10} ${N * 10}`}
            role="img"
            aria-label="Your print, mirrored"
          >
            <rect width={N * 10} height={N * 10} rx="2" />
            {print.map((i) => (
              <circle
                key={i}
                cx={N * 10 - (i % N) * 10 - 5}
                cy={Math.floor(i / N) * 10 + 5}
                r="5.4"
              />
            ))}
          </svg>
        )}
      </div>
    </div>
  );
}

export function Lesson({ game, say }: { game: Game; say: Say }) {
  if (game === "circle" || game === "stroke") return <Draw shape={game} say={say} />;
  if (game === "kern") return <Kern say={say} />;
  if (game === "mix") return <Mix say={say} />;
  if (game === "crop") return <Crop say={say} />;
  return <Lino say={say} />;
}
