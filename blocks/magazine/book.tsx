"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { type Leaf, pages } from "./data";
import { fold, mirror, type Pt, shade, tether } from "./fold";
import s from "./magazine.module.css";

const SINGLE = "(max-width: 1023px)";
const LAST = pages.length;

type Side = 1 | -1;
/** A sheet in the air. `t` runs from 0, flat where it was, to 1, flat on the other side. */
type Turn = {
  dir: Side;
  top: boolean;
  p: Pt;
  held: boolean;
  /** Set while the sheet moves on its own. */
  auto: { t: number; to: 0 | 1; off: Pt; t0: number } | null;
};

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const poly = (pts: Pt[]) =>
  `polygon(${pts.map((q) => `${q.x.toFixed(2)}px ${q.y.toFixed(2)}px`).join(",")})`;

export function Book() {
  const [at, setAt] = useState(0);
  const [single, setSingle] = useState(false);
  const book = useRef<HTMLDivElement>(null);
  const leaves = useRef<(HTMLElement | null)[]>([]);
  const m = useRef({
    at: 0,
    single: false,
    turn: null as Turn | null,
    ear: { dir: 1 as Side, top: false, size: 0, goal: 0 },
    queue: [] as Side[],
    grab: null as null | {
      x: number;
      y: number;
      dir: Side | 0;
      top: boolean;
      vx: number;
      t: number;
      lx: number;
    },
    raf: 0,
    last: 0,
  });

  const can = useCallback((dir: Side) => {
    const step = m.current.single ? 1 : 2;
    const to = m.current.at + dir * step;
    return to >= 0 && to < LAST;
  }, []);

  /** Lay out every leaf for the current state. No React in here, it runs each frame. */
  const paint = useCallback(() => {
    const el = book.current;
    if (!el) return;
    const st = m.current;
    const h = el.clientHeight;
    const w = st.single ? el.clientWidth : el.clientWidth / 2;
    const spine = st.single ? 0 : w;
    const { turn, ear } = st;
    const shown = new Map<number, { x: number; z: number }>();
    const put = (i: number, x: number, z: number) => i >= 0 && i < LAST && shown.set(i, { x, z });

    let dir: Side = 1;
    let top = false;
    let p: Pt | null = null;
    if (turn) {
      ({ dir, top, p } = turn);
    } else if (ear.size > 0.5 && can(ear.dir)) {
      ({ dir, top } = ear);
      p = { x: w - ear.size, y: top ? ear.size * 0.62 : h - ear.size * 0.62 };
    }
    // On single pages, going back brings the previous sheet in from the left.
    const back1 = st.single && dir === -1;
    if (back1 && !turn) p = null;

    let front = -1;
    let over = -1;
    if (st.single) {
      put(st.at, 0, 1);
      if (p && !back1) {
        put(st.at + 1, 0, 0);
        front = st.at;
      } else if (p) {
        front = st.at - 1;
        put(front, 0, 2);
      }
      if (p) over = LAST;
    } else {
      put(st.at, 0, 1);
      put(st.at + 1, w, 1);
      if (p && dir === 1) {
        front = st.at + 1;
        over = st.at + 2;
        put(st.at + 3, w, 0);
      } else if (p) {
        front = st.at;
        over = st.at - 1;
        put(st.at - 2, 0, 0);
      }
    }

    leaves.current.forEach((leaf, i) => {
      if (!leaf) return;
      const page = leaf.firstElementChild as HTMLElement;
      const dark = page.lastElementChild as HTMLElement;
      const on = shown.get(i);
      leaf.style.visibility = on ? "visible" : "hidden";
      leaf.style.zIndex = String(on?.z ?? 0);
      leaf.style.transform = `translate(${on?.x ?? 0}px, 0)`;
      leaf.style.filter = "";
      page.style.clipPath = "";
      dark.style.background = "";
    });
    if (!p) return;

    const cy = top ? 0 : h;
    const f = fold(tether(p, w, h, cy), w, h, cy);
    if (!f) return;
    // `side` is where the sheet lies: 1 for the right page, -1 mirrored for the left page.
    const side: Side = st.single ? 1 : dir;
    const lift = Math.min(1, f.far / (w * 0.5));
    const low = Math.min(1, Math.max(0, (2 * w - f.far) / (w * 0.5)));
    const force = Math.min(lift, low);
    const r = Math.min(f.far / 2, w * 0.42);
    const flip = (q: Pt, right: boolean): Pt => (right ? q : { x: w - q.x, y: q.y });
    const turnN = (v: Pt, right: boolean): Pt => (right ? v : { x: -v.x, y: v.y });

    const flat = leaves.current[front];
    if (flat) {
      const page = flat.firstElementChild as HTMLElement;
      const right = side === 1;
      page.style.clipPath = f.flat.length ? poly(f.flat.map((q) => flip(q, right))) : "inset(50%)";
      const back = turnN({ x: -f.n.x, y: -f.n.y }, right);
      (page.lastElementChild as HTMLElement).style.background = shade(
        flip(f.mid, right),
        back,
        w,
        h,
        [
          [0, 0.2 * force],
          [r * 0.35, 0.07 * force],
          [r, 0],
        ],
      );
      if (back1) flat.style.zIndex = "2";
    }

    const flap = leaves.current[over];
    if (flap) {
      const page = flap.firstElementChild as HTMLElement;
      const right = side === -1;
      const place = (u: number, v: number) => {
        const q = mirror({ x: right ? u : w - u, y: v }, f);
        return { x: spine + side * q.x, y: q.y };
      };
      const o = place(0, 0);
      const a = place(1, 0);
      const b = place(0, 1);
      flap.style.visibility = "visible";
      flap.style.zIndex = "4";
      flap.style.transform = `matrix(${a.x - o.x}, ${a.y - o.y}, ${b.x - o.x}, ${b.y - o.y}, ${o.x}, ${o.y})`;
      flap.style.filter = `drop-shadow(0 ${3 + 9 * force}px ${5 + 20 * force}px rgb(var(--sec-shade) / ${0.14 + 0.2 * force}))`;
      page.style.clipPath = poly(f.over.map((q) => flip(q, right)));
      // Paper rolling over the crease: dark in the bend, a lit ridge, a soft valley, then flat.
      const k = 0.35 + 0.65 * force;
      (page.lastElementChild as HTMLElement).style.background = shade(
        flip(f.mid, right),
        turnN(f.n, right),
        w,
        h,
        [
          [0, 0.3 * k],
          [r * 0.1, 0.1 * k],
          [r * 0.24, 0],
          [r * 0.42, 0.02 * k],
          [r * 0.78, 0.13 * k],
          [r * 1.5, 0],
        ],
      );
    }

    const under =
      leaves.current[st.single ? (back1 ? st.at : st.at + 1) : dir === 1 ? st.at + 3 : st.at - 2];
    if (under) {
      const right = side === 1;
      const page = under.firstElementChild as HTMLElement;
      (page.lastElementChild as HTMLElement).style.background = shade(
        flip(f.mid, right),
        turnN(f.n, right),
        w,
        h,
        [
          [0, 0.34 * (0.3 + 0.7 * force)],
          [r * 0.3, 0.14 * force],
          [r * 0.9, 0],
        ],
      );
    }
  }, [can]);

  const size = useCallback(() => {
    const el = book.current;
    const w = (el?.clientWidth ?? 2) / (m.current.single ? 1 : 2);
    return { w, h: el?.clientHeight ?? 1 };
  }, []);

  /** Where the corner is on its way over, as a low arc from one side to the other. */
  const arc = useCallback(
    (t: number, top: boolean): Pt => {
      const { w, h } = size();
      const up = Math.sin(Math.PI * t) * Math.min(w * 0.42, h * 0.3);
      return { x: Math.cos(Math.PI * t) * w, y: top ? up : h - up };
    },
    [size],
  );

  /** Single pages going back run the same sheet in reverse. */
  const start = useCallback((dir: Side): 0 | 1 => (m.current.single && dir === -1 ? 1 : 0), []);

  const run = useCallback(() => {
    const st = m.current;
    if (st.raf) return;
    st.last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - st.last) / 1000, 0.05);
      st.last = now;
      let busy = false;
      if (!st.turn && st.queue.length) {
        const next = st.queue.shift();
        if (next && can(next)) throwOver(next);
      }
      const turn = st.turn;
      if (turn?.auto) {
        busy = true;
        const a = turn.auto;
        a.t = Math.min(
          1,
          a.t + (dt / (0.35 + 0.75 * Math.abs(a.to - a.t0))) * (st.queue.length ? 2.4 : 1),
        );
        const e = a.t < 0.5 ? 4 * a.t ** 3 : 1 - (-2 * a.t + 2) ** 3 / 2;
        // From rest it eases in and out, out of a hand it only eases out.
        const from = start(turn.dir);
        const ease = a.t0 === from ? e * 0.65 + 0.35 * (1 - (1 - a.t) ** 3) : 1 - (1 - a.t) ** 3;
        const q = arc(a.t0 + (a.to - a.t0) * ease, turn.top);
        turn.p = { x: q.x + a.off.x * (1 - ease), y: q.y + a.off.y * (1 - ease) };
        if (a.t >= 1) {
          const done = a.to !== from;
          st.turn = null;
          st.ear.size = 0;
          if (done) {
            st.at += turn.dir * (st.single ? 1 : 2);
            setAt(st.at);
          }
        }
      } else if (turn?.held) {
        busy = true;
      }
      if (!st.turn) {
        const ear = st.ear;
        if (!can(ear.dir)) {
          ear.dir = can(1) ? 1 : -1;
          ear.top = false;
          ear.size = 0;
        }
        if (Math.abs(ear.goal - ear.size) > 0.3) {
          ear.size += (ear.goal - ear.size) * (1 - Math.exp(-dt * 9));
          busy = true;
        } else ear.size = ear.goal;
      }
      paint();
      st.raf = busy ? requestAnimationFrame(frame) : 0;
    };

    function throwOver(dir: Side) {
      const from = start(dir);
      const to = from === 0 ? 1 : 0;
      const ear = st.ear;
      const same = ear.dir === dir && ear.size > 0.5 && !st.single;
      const { w, h } = size();
      const top = same ? ear.top : false;
      const p0 = same
        ? { x: w - ear.size, y: top ? ear.size * 0.62 : h - ear.size * 0.62 }
        : arc(from, top);
      const a0 = arc(from, top);
      st.turn = {
        dir,
        top,
        p: p0,
        held: false,
        auto: { t: 0, to, t0: from, off: { x: p0.x - a0.x, y: p0.y - a0.y } },
      };
    }
    st.raf = requestAnimationFrame(frame);
  }, [arc, can, paint, size, start]);

  const go = useCallback(
    (dir: Side) => {
      const st = m.current;
      if (calm()) {
        if (!can(dir)) return;
        st.at += dir * (st.single ? 1 : 2);
        st.turn = null;
        setAt(st.at);
        run();
        return;
      }
      if (st.queue.length < 2) st.queue.push(dir);
      run();
    },
    [can, run],
  );

  useLayoutEffect(() => {
    const st = m.current;
    const mq = matchMedia(SINGLE);
    const fit = () => {
      st.turn = null;
      st.queue = [];
      if (st.single !== mq.matches) {
        st.single = mq.matches;
        if (!st.single) st.at -= st.at % 2;
        setSingle(st.single);
        setAt(st.at);
      }
      const { w } = size();
      st.ear.goal = w * (st.single ? 0.1 : 0.075);
      if (!st.ear.size) st.ear.size = st.ear.goal;
      paint();
      run();
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (book.current) ro.observe(book.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, [paint, run, size]);

  useEffect(() => {
    leaves.current.forEach((leaf, i) => {
      if (leaf) leaf.inert = !(i === at || (!single && i === at + 1));
    });
  }, [at, single]);

  /** Pointer in book terms: which side, which corner, and is it close enough to grab. */
  const probe = (e: PointerEvent) => {
    const r = book.current?.getBoundingClientRect();
    if (!r) return null;
    const { w, h } = size();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const dir: Side = m.current.single ? (x > w * 0.5 ? 1 : -1) : x > w ? 1 : -1;
    const edge = m.current.single ? Math.min(x, w - x) : dir === 1 ? 2 * w - x : x;
    const near = edge < w * 0.2 && (y < h * 0.22 || y > h * 0.78);
    return { dir, top: y < h / 2, near };
  };

  const down = (e: PointerEvent) => {
    const at0 = probe(e);
    if (!at0 || e.button !== 0 || (e.pointerType === "mouse" && !at0.near) || m.current.turn)
      return;
    if (e.pointerType === "mouse") e.preventDefault();
    m.current.grab = {
      x: e.clientX,
      y: e.clientY,
      dir: 0,
      top: at0.top,
      vx: 0,
      t: e.timeStamp,
      lx: e.clientX,
    };
  };

  const slide = (e: PointerEvent) => {
    const st = m.current;
    const g = st.grab;
    if (!g) {
      if (e.pointerType !== "mouse" || st.turn) return;
      const hit = probe(e);
      const { w } = size();
      const ear = st.ear;
      const lift = hit?.near && can(hit.dir) && !(st.single && hit.dir === -1);
      if (book.current) book.current.style.cursor = hit?.near && can(hit.dir) ? "grab" : "";
      if (lift && hit && (ear.dir !== hit.dir || ear.top !== hit.top)) {
        ear.dir = hit.dir;
        ear.top = hit.top;
        ear.size = 0;
      }
      ear.goal = w * (lift ? 0.17 : st.single ? 0.1 : 0.075);
      if (ear.goal !== ear.size) run();
      return;
    }
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (g.dir === 0) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy) * 0.6) return;
      const dir: Side = dx < 0 ? 1 : -1;
      if (!can(dir)) {
        st.grab = null;
        return;
      }
      g.dir = dir;
      book.current?.setPointerCapture(e.pointerId);
      st.turn = { dir, top: g.top, p: arc(start(dir), g.top), held: true, auto: null };
    }
    g.vx = g.vx * 0.6 + ((e.clientX - g.lx) / Math.max(1, e.timeStamp - g.t)) * 0.4;
    g.t = e.timeStamp;
    g.lx = e.clientX;
    const turn = st.turn;
    if (!turn) return;
    const from = arc(start(g.dir), g.top);
    const { w, h } = size();
    const reach = st.single || e.pointerType !== "mouse" ? 1.7 : 1.1;
    const mirrorX = st.single ? 1 : g.dir;
    // Paper always bows a little, so a level drag still lifts the corner.
    const x = from.x + dx * mirrorX * reach;
    const bow = Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) * h * 0.07;
    turn.p = tether({ x, y: from.y + dy * 0.9 + (g.top ? bow : -bow) }, w, h, g.top ? 0 : h);
    run();
  };

  const drop = (e: PointerEvent) => {
    const st = m.current;
    const g = st.grab;
    st.grab = null;
    if (!g) return;
    if (g.dir === 0) {
      // A plain click or tap on the corner turns the page.
      const hit = probe(e);
      if (hit?.near && e.type === "pointerup") go(hit.dir);
      return;
    }
    const turn = st.turn;
    if (!turn) return;
    const { w } = size();
    const t0 = Math.acos(Math.max(-1, Math.min(1, turn.p.x / w))) / Math.PI;
    const from = start(turn.dir);
    const gone = Math.abs(t0 - from);
    const speed = -g.vx * g.dir;
    const over = e.timeStamp - g.t < 90 && Math.abs(speed) > 0.35 ? speed > 0 : gone > 0.42;
    const to: 0 | 1 = over ? (from === 0 ? 1 : 0) : from;
    const a0 = arc(t0, turn.top);
    turn.held = false;
    turn.auto = { t: 0, to, t0, off: { x: turn.p.x - a0.x, y: turn.p.y - a0.y } };
    run();
  };

  const keys = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "PageDown") go(1);
    else if (e.key === "ArrowLeft" || e.key === "PageUp") go(-1);
    else return;
    e.preventDefault();
  };

  const step = single ? 1 : 2;
  const label = single ? `Page ${at + 1} of ${LAST}` : `Pages ${at + 1} and ${at + 2} of ${LAST}`;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: arrow keys are a shortcut, the buttons do the same
    <div className={s.table} onKeyDown={keys}>
      <div
        ref={book}
        className={s.book}
        onPointerDown={down}
        onPointerMove={slide}
        onPointerUp={drop}
        onPointerCancel={drop}
        onPointerLeave={() => {
          const st = m.current;
          if (st.grab || st.turn) return;
          st.ear.goal = size().w * (st.single ? 0.1 : 0.075);
          run();
        }}
      >
        <span className={s.pile} data-side="left" style={{ opacity: at > 0 ? 1 : 0 }} />
        <span className={s.pile} data-side="right" style={{ opacity: at + step < LAST ? 1 : 0 }} />
        {pages.map((page, i) => (
          <article
            // biome-ignore lint/suspicious/noArrayIndexKey: pages never reorder
            key={i}
            ref={(el) => {
              leaves.current[i] = el;
            }}
            className={s.leaf}
            data-side={i % 2 ? "right" : "left"}
            data-first={i < 2 ? "" : undefined}
          >
            <Page page={page} folio={i + 14} right={i % 2 === 1} />
          </article>
        ))}
        {/* The blank reverse of a sheet, seen when single pages turn. */}
        <div
          ref={(el) => {
            leaves.current[LAST] = el;
          }}
          className={s.leaf}
          aria-hidden="true"
        >
          <div className={s.page} data-paper="white">
            <span className={s.dark} />
          </div>
        </div>
      </div>
      <div className={s.nav}>
        <button type="button" onClick={() => go(-1)} disabled={at === 0} aria-label="Previous page">
          <ArrowLeft aria-hidden />
        </button>
        <span aria-live="polite">{label}</span>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={at + step >= LAST}
          aria-label="Next page"
        >
          <ArrowRight aria-hidden />
        </button>
      </div>
    </div>
  );
}

function Page({ page, folio, right }: { page: Leaf; folio: number; right: boolean }) {
  return (
    <div
      className={s.page}
      data-paper={page.paper}
      data-right={right ? "" : undefined}
      data-columns={page.columns.length}
    >
      <span className={s.running}>Halfway</span>
      {page.title ? <h3 className={s.srOnly}>{page.title}</h3> : null}
      <div className={s.columns}>
        {page.columns.map((c) => (
          <div key={c.word} className={s.column}>
            <span className={s.word} aria-hidden="true">
              {c.word}
            </span>
            {c.by ? <p className={s.by}>{c.by}</p> : null}
            {c.text ? (
              <p className={s.text}>
                <b>{c.lead}</b> {c.text}
              </p>
            ) : null}
          </div>
        ))}
      </div>
      <span className={s.folio}>{folio}</span>
      <span className={s.dark} />
    </div>
  );
}
