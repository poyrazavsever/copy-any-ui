"use client";

import { Check, Download } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./pattern-tiles.module.css";
import {
  type Face,
  face,
  MATRIX,
  parts,
  type Recipe,
  RULES,
  type Rule,
  STEPS,
  toSvg,
} from "./tiles";

const COLORS = [
  { name: "Cobalt", token: "--sec-cobalt" },
  { name: "Bottle green", token: "--sec-green" },
  { name: "Pink", token: "--sec-pink" },
  { name: "Yolk", token: "--sec-yolk" },
  { name: "Ice", token: "--sec-ice" },
];
const ALL = [0, 1, 2, 3, 4];
const FLIP = 680;
const PACE = 58;

type Tile = {
  now: Face;
  next: Face | null;
  start: number;
  angle: number;
  wait: { at: number; face: Face; angle: number }[];
  near: number;
};

const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const title = (r: string) => r[0].toUpperCase() + r.slice(1);
const paths = new Map<string, Path2D>();
const path = (d: string) => {
  let p = paths.get(d);
  if (!p) {
    p = new Path2D(d);
    paths.set(d, p);
  }
  return p;
};
/** Quick off the mark, then a small swing past the end before the tile lies flat. */
const swing = (t: number) => {
  const u = t - 1;
  return 1 + 2.1 * u * u * u + 1.1 * u * u;
};

function Sample({ rule }: { rule: Rule }) {
  const recipe: Recipe = { rule, step: 0, x: 1, y: 1, colors: [0, 3] };
  return (
    <svg className={s.sample} viewBox="0 0 200 200" aria-hidden="true">
      {[0, 1, 2, 3].map((n) => {
        const x = n % 2;
        const y = n >> 1;
        const f = face(recipe, x, y, false);
        return (
          <g
            key={n}
            transform={
              f.flip
                ? `matrix(-1 0 0 1 ${x * 100 + 100} ${y * 100})`
                : `translate(${x * 100} ${y * 100})`
            }
          >
            {parts({ ...f, eye: [-1, -1, -1, -1] }).map((p) => (
              <path
                key={p.d + p.place}
                d={p.d}
                className={p.color ? s.sampleLight : s.sampleDeep}
                transform={`matrix(${MATRIX[p.place].join(" ")})`}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function Maker() {
  const [rule, setRule] = useState<Rule>("waves");
  const [colors, setColors] = useState(ALL);
  const [said, setSaid] = useState("");
  const [saved, setSaved] = useState(false);

  const field = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const grid = useRef({ cols: 0, rows: 0, size: 1, left: 0, top: 0 });
  const tiles = useRef<Tile[]>([]);
  const recipe = useRef<Recipe>({ rule: "waves", step: 0, x: 4, y: 2, colors: ALL });
  const turned = useRef(new Set<string>());
  const ink = useRef<string[]>([]);
  const wake = useRef(() => {});
  const hover = useRef(-1);
  const cursor = useRef({ x: 0, y: 0, on: false });
  const stroke = useRef<{ id: number; last: number; x: number; y: number; drag: boolean } | null>(
    null,
  );
  const count = useRef(0);

  /** What a tile should end up as. */
  const goal = useCallback(
    (x: number, y: number) => face(recipe.current, x, y, turned.current.has(`${x},${y}`)),
    [],
  );

  /** Sends one tile over, in the direction it was pushed. */
  const send = useCallback(
    (n: number, at: number, angle: number) => {
      const { cols } = grid.current;
      const t = tiles.current[n];
      if (!t) return;
      const f = goal(n % cols, Math.floor(n / cols));
      if (isCalm()) {
        t.now = f;
        t.next = null;
        t.wait = [];
      } else t.wait.push({ at, face: f, angle });
      wake.current();
    },
    [goal],
  );

  /** A travelling wave from a point on the field, given in tiles. */
  const wave = useCallback(
    (px: number, py: number) => {
      const { cols, rows } = grid.current;
      const now = performance.now();
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const dx = x + 0.5 - px;
          const dy = y + 0.5 - py;
          const far = Math.hypot(dx, dy);
          // Late tiles of an older wave are overtaken by the new one.
          const t = tiles.current[y * cols + x];
          const at = now + Math.max(0, far - 0.7) * PACE;
          if (t) t.wait = t.wait.filter((w) => w.at < at - 160);
          send(y * cols + x, at, far < 0.8 ? 0 : Math.atan2(dy, dx));
        }
    },
    [send],
  );

  const press = useCallback(
    (x: number, y: number) => {
      const r = recipe.current;
      recipe.current = { ...r, step: (r.step + 1) % STEPS, x, y };
      turned.current.clear();
      wave(x + 0.5, y + 0.5);
      setSaid(`New ${r.rule} pattern from column ${x + 1}, row ${y + 1}`);
    },
    [wave],
  );

  const turn = useCallback(
    (x: number, y: number, angle: number) => {
      const key = `${x},${y}`;
      if (!turned.current.delete(key)) turned.current.add(key);
      send(y * grid.current.cols + x, performance.now(), angle);
    },
    [send],
  );

  useEffect(() => {
    const box = field.current;
    const el = canvas.current;
    const c = el?.getContext("2d", { alpha: false });
    if (!box || !el || !c) return;
    const style = getComputedStyle(box);
    ink.current = COLORS.map((k) => style.getPropertyValue(k.token).trim());
    const joint = style.getPropertyValue("--sec-joint").trim();
    const mark = style.getPropertyValue("--sec-fg").trim();
    let frame = 0;
    let dpr = 1;

    const paint = (f: Face) => {
      c.save();
      if (f.flip) c.transform(-1, 0, 0, 1, 100, 0);
      for (const p of parts(f)) {
        c.fillStyle = ink.current[p.color];
        if (p.place === "same") c.fill(path(p.d));
        else {
          c.save();
          c.transform(...MATRIX[p.place]);
          c.fill(path(p.d));
          c.restore();
        }
      }
      c.restore();
    };

    const draw = (time: number) => {
      frame = 0;
      const { cols, size, left, top } = grid.current;
      const edgeX = (x: number) => Math.round((left + x * size) * dpr);
      const edgeY = (y: number) => Math.round((top + y * size) * dpr);
      const flying: { n: number; k: number; angle: number; near: number }[] = [];
      let busy = false;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = joint;
      c.fillRect(0, 0, el.width, el.height);

      tiles.current.forEach((t, n) => {
        while (t.wait.length && t.wait[0].at <= time) {
          const w = t.wait.shift();
          if (!w) break;
          const k = t.next ? swing(Math.min(1, (time - t.start) / FLIP)) : 1;
          if (t.next && k < 0.5) t.next = w.face;
          else {
            // Already past half way: the new side is up, so it swings on from where it is.
            if (t.next) t.now = t.next;
            t.next = w.face;
            t.start = w.at;
            t.angle = w.angle;
          }
        }
        if (t.wait.length || t.next) busy = true;
        let k = 0;
        if (t.next) {
          const p = (time - t.start) / FLIP;
          if (p >= 1) {
            t.now = t.next;
            t.next = null;
          } else k = swing(Math.max(0, p));
        }
        const want = n === hover.current ? 1 : 0;
        t.near += (want - t.near) * (isCalm() ? 1 : 0.22);
        if (Math.abs(want - t.near) < 0.01) t.near = want;
        else busy = true;
        if (t.next || t.near) flying.push({ n, k, angle: t.angle, near: t.near });
        else {
          const x = n % cols;
          const y = Math.floor(n / cols);
          const a = edgeX(x);
          const b = edgeY(y);
          c.setTransform((edgeX(x + 1) - a) / 100, 0, 0, (edgeY(y + 1) - b) / 100, a, b);
          paint(t.now);
        }
      });

      // Tiles in the air come last. Seen from above, a flip is a squeeze along its own direction.
      flying.sort((a, b) => Math.sin(a.k * Math.PI) - Math.sin(b.k * Math.PI));
      for (const { n, k, angle, near } of flying) {
        const t = tiles.current[n];
        const up = Math.sin(Math.min(1, k) * Math.PI);
        const flat = Math.max(0.015, Math.abs(Math.cos(k * Math.PI)));
        const grow = ((size * dpr) / 100) * (1 + up * 0.16 - near * 0.07);
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.translate(
          (left + ((n % cols) + 0.5) * size) * dpr,
          (top + (Math.floor(n / cols) + 0.5) * size) * dpr,
        );
        c.rotate(angle);
        c.scale(flat, 1);
        c.rotate(-angle);
        c.rotate(near * 0.12);
        c.scale(grow, grow);
        c.translate(-50, -50);
        paint(k > 0.5 && t.next ? t.next : t.now);
        if (up > 0.01) {
          c.globalAlpha = up * (k > 0.5 ? 0.3 : 0.16);
          c.fillStyle = k > 0.5 ? "#fff" : mark;
          c.fillRect(0, 0, 100, 100);
          c.globalAlpha = 1;
        }
      }

      const at = cursor.current;
      if (at.on) {
        const w = 4 * dpr;
        c.setTransform(1, 0, 0, 1, 0, 0);
        const side = size * dpr;
        c.lineWidth = w * 2;
        c.strokeStyle = "#fff";
        c.strokeRect(edgeX(at.x) + w, edgeY(at.y) + w, side - w * 2, side - w * 2);
        c.lineWidth = w;
        c.strokeStyle = mark;
        c.strokeRect(edgeX(at.x) + w / 2, edgeY(at.y) + w / 2, side - w, side - w);
      }
      if (busy) frame = requestAnimationFrame(draw);
    };
    wake.current = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const fit = () => {
      const width = box.clientWidth;
      const height = box.clientHeight;
      if (!width || !height) return;
      dpr = Math.min(2, devicePixelRatio || 1);
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      // The number of columns for which whole tiles fill the field best.
      const wish = Math.min(148, Math.max(72, 46 + width * 0.045));
      let best = { cols: 1, rows: 1, off: 9 };
      const middle = Math.round(width / wish);
      for (let cols = Math.max(3, middle - 2); cols <= middle + 2; cols++) {
        const exact = height / (width / cols);
        const rows = Math.max(2, Math.round(exact));
        const off = Math.abs(rows - exact) / rows + Math.abs(cols - middle) * 0.004;
        if (off < best.off) best = { cols, rows, off };
      }
      const { cols, rows } = best;
      const size = Math.max(width / cols, height / rows);
      if (cols !== grid.current.cols || rows !== grid.current.rows) {
        if (!count.current)
          recipe.current = {
            ...recipe.current,
            x: Math.round(cols * 0.36),
            y: Math.floor(rows / 2),
          };
        tiles.current = Array.from({ length: cols * rows }, (_, n) => ({
          now: goal(n % cols, Math.floor(n / cols)),
          next: null,
          start: 0,
          angle: 0,
          wait: [],
          near: 0,
        }));
      }
      grid.current = {
        cols,
        rows,
        size,
        left: (width - cols * size) / 2,
        top: (height - rows * size) / 2,
      };
      cursor.current.x = Math.min(cols - 1, cursor.current.x);
      cursor.current.y = Math.min(rows - 1, cursor.current.y);
      cancelAnimationFrame(frame);
      draw(performance.now());
    };
    const watch = new ResizeObserver(fit);
    watch.observe(box);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      frame = 0;
      wake.current = () => {};
    };
  }, [goal]);

  /** A new rule or colour runs through the field from the button that was pressed. */
  const reset = (change: Partial<Recipe>, from: Element) => {
    recipe.current = { ...recipe.current, ...change };
    count.current++;
    const box = field.current?.getBoundingClientRect();
    const b = from.getBoundingClientRect();
    const { size } = grid.current;
    if (box)
      wave((b.left + b.width / 2 - box.left) / size, Math.min(b.top - box.top, box.height) / size);
  };

  const pickRule = (next: Rule, from: Element) => {
    setRule(next);
    setSaved(false);
    reset({ rule: next }, from);
  };

  const pickColor = (n: number, from: Element) => {
    const has = colors.includes(n);
    if (has && colors.length === 2) {
      setSaid("A pattern needs two colours");
      return;
    }
    const next = has ? colors.filter((c) => c !== n) : [...colors, n].sort();
    setColors(next);
    setSaved(false);
    reset({ colors: next }, from);
  };

  const place = (e: PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    const { cols, rows, size, left, top } = grid.current;
    const px = (e.clientX - box.left - left) / size;
    const py = (e.clientY - box.top - top) / size;
    const x = Math.floor(px);
    const y = Math.floor(py);
    return { px, py, x, y, n: x >= 0 && y >= 0 && x < cols && y < rows ? y * cols + x : -1 };
  };
  const setHover = (n: number) => {
    if (hover.current === n) return;
    hover.current = n;
    wake.current();
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    const at = place(e);
    if (at.n < 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    stroke.current = { id: e.pointerId, last: at.n, x: at.px, y: at.py, drag: false };
    cursor.current = { x: at.x, y: at.y, on: false };
    setHover(at.n);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const at = place(e);
    const line = stroke.current;
    if (!line) {
      if (e.pointerType === "mouse") setHover(at.n);
      return;
    }
    if (line.id !== e.pointerId) return;
    // Walk the way in small steps so a fast stroke skips no tile.
    const { cols, rows } = grid.current;
    const dx = at.px - line.x;
    const dy = at.py - line.y;
    const angle = Math.atan2(dy, dx);
    const steps = Math.ceil(Math.hypot(dx, dy) * 4);
    for (let i = 1; i <= steps; i++) {
      const x = Math.floor(line.x + (dx * i) / steps);
      const y = Math.floor(line.y + (dy * i) / steps);
      const n = y * cols + x;
      if (x < 0 || y < 0 || x >= cols || y >= rows || n === line.last) continue;
      if (!line.drag) turn(line.last % cols, Math.floor(line.last / cols), angle);
      line.drag = true;
      line.last = n;
      turn(x, y, angle);
    }
    line.x = at.px;
    line.y = at.py;
    setHover(line.drag ? -1 : at.n);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const line = stroke.current;
    stroke.current = null;
    if (e.pointerType !== "mouse") setHover(-1);
    if (!line || e.type === "pointercancel") return;
    count.current++;
    setSaved(false);
    if (line.drag) setSaid("Path turned");
    else press(line.last % grid.current.cols, Math.floor(line.last / grid.current.cols));
  };

  const key = (e: KeyboardEvent) => {
    const at = cursor.current;
    const { cols, rows } = grid.current;
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      e.key
    ];
    if (step) {
      cursor.current = {
        x: Math.min(cols - 1, Math.max(0, at.x + step[0])),
        y: Math.min(rows - 1, Math.max(0, at.y + step[1])),
        on: true,
      };
      setSaid(`Column ${cursor.current.x + 1}, row ${cursor.current.y + 1}`);
    } else if (e.key === "Enter") press(at.x, at.y);
    else if (e.key === " ") {
      turn(at.x, at.y, 0);
      setSaid("Tile turned");
    } else return;
    e.preventDefault();
    count.current++;
    setSaved(false);
    wake.current();
  };

  const save = () => {
    const { cols, rows } = grid.current;
    const file = new Blob([toSvg(cols, rows, goal, ink.current)], { type: "image/svg+xml" });
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fourcorner-${rule}-${cols}x${rows}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setSaved(true);
    setSaid(`Saved, ${cols} by ${rows} tiles`);
  };

  return (
    <>
      <header className={s.head}>
        <h1 className={s.title}>
          Press a tile.
          <br />
          The rest follow.
        </h1>
        <div className={s.side}>
          <p className={s.note}>
            Fourcorner lays tiles that always meet at the edges. Drag to turn a path of your own.
          </p>
          <button type="button" className={`${s.save} ${s.wide}`} onClick={save}>
            {saved ? <Check aria-hidden="true" /> : <Download aria-hidden="true" />}
            {saved ? "Saved" : "Save as SVG"}
          </button>
        </div>
      </header>

      <div
        ref={field}
        className={s.field}
        role="application"
        aria-label="Tile field. Arrow keys move, Enter sends a wave, space turns one tile."
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the field is worked with the keyboard too
        tabIndex={0}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerLeave={() => !stroke.current && setHover(-1)}
        onKeyDown={key}
        onFocus={(e) => {
          cursor.current.on = e.currentTarget.matches(":focus-visible");
          wake.current();
        }}
        onBlur={() => {
          cursor.current.on = false;
          wake.current();
        }}
      >
        <canvas ref={canvas} className={s.canvas} />
      </div>

      <div className={s.bar}>
        <fieldset className={s.rules}>
          <legend className={s.hidden}>Shapes</legend>
          {RULES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={r === rule}
              onClick={(e) => pickRule(r, e.currentTarget)}
            >
              <Sample rule={r} />
              {title(r)}
            </button>
          ))}
        </fieldset>
        <fieldset className={s.colors}>
          <legend className={s.hidden}>Colours</legend>
          {COLORS.map((c, n) => (
            <button
              key={c.name}
              type="button"
              aria-label={c.name}
              aria-pressed={colors.includes(n)}
              onClick={(e) => pickColor(n, e.currentTarget)}
            >
              <span style={{ background: `var(${c.token})` }} />
            </button>
          ))}
        </fieldset>
        <button type="button" className={`${s.save} ${s.narrow}`} onClick={save}>
          {saved ? <Check aria-hidden="true" /> : <Download aria-hidden="true" />}
          {saved ? "Saved" : "Save"}
        </button>
      </div>
      <p className={s.hidden} role="status">
        {said}
      </p>
    </>
  );
}
