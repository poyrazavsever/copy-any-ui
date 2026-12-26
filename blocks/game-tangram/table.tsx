"use client";

import { ArrowRight, FlipHorizontal2, Lightbulb, RotateCcw, RotateCw, Undo2 } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { alive, SHOW } from "./alive";
import s from "./game-tangram.module.css";
import {
  area,
  type Kind,
  type Pose,
  type Pt,
  place,
  poseOf,
  shared,
  snap,
  solved,
  within,
} from "./geometry";
import { type PieceId, pieces, puzzles } from "./puzzles";

/* ---------- how the table is laid out, in units ---------- */
type View = { w: number; h: number; top: number; tall: boolean; rows: Pt };
const WIDE: View = { w: 14.24, h: 8.9, top: 4.54, tall: false, rows: [0, 0] };

/** `head` is where the words end and `bar` where the buttons begin, in pixels. */
function measure(width: number, height: number, head: number, bar: number): View {
  const free = bar - head;
  if (width < height * 0.95) {
    const px = Math.min(width / 8.2, free / 8.8);
    const spare = free / px - 8.8;
    const row = 3.4 + spare * 0.36;
    return {
      w: width / px,
      h: height / px,
      top: head / px + 2.9 + spare * 0.3,
      tall: true,
      rows: [row, row + 1.65 + Math.min(0.5, spare * 0.12)],
    };
  }
  const stacked = width < 1024;
  const px = stacked ? Math.min(width / 13.9, free / 7) : Math.min(width / 13.9, height / 8.9, 170);
  const top = stacked ? (head + free / 2) / px - 0.3 : (height * 0.51) / px;
  return { w: width / px, h: height / px, top, tall: false, rows: [0, 0] };
}

type Rest = [x: number, y: number, rot: number];
/** Loose pieces lie left and right of the shape, or under it on a tall screen. */
function rest(i: number, v: View): Rest {
  if (v.tall) {
    const [y, low] = v.rows;
    const spots: Rest[] = [
      [-2.45, y, 5],
      [0.55, y, 5],
      [-2.85, low, 5],
      [-0.75, low, 5],
      [0.55, low + 0.25, 1],
      [3.15, y - 0.1, 1],
      [2.65, low, 0],
    ];
    return spots[i];
  }
  const far = Math.min(v.w / 2 - 1.2, 6.2);
  const near = far - 1.4;
  const spots: Rest[] = [
    [-far + 0.25, -0.75, 7],
    [far - 0.2, -1.55, 3],
    [-far + 0.15, 1.35, 2],
    [-near + 0.1, 2.65, 1],
    [near - 0.1, 2.35, 6],
    [far + 0.05, 0.55, 1],
    [far - 0.1, 2.05, 1],
  ];
  return spots[i];
}
const scatter = (v: View): Pose[] =>
  pieces.map((_, i) => {
    const [x, y, rot] = rest(i, v);
    return { x, y, rot, flip: false };
  });

/* ---------- drawing one piece ---------- */
const LIGHT: Pt = [-0.55, -0.835];
const n3 = (v: number) => Math.round(v * 1000) / 1000;
const path = (p: Pt[]) => `M${p.map((c) => `${n3(c[0])} ${n3(c[1])}`).join("L")}Z`;

/** Moves every side inwards by w. */
function inset(p: Pt[], w: number): Pt[] {
  const normal = p.map((c, i): Pt => {
    const d = p[(i + 1) % p.length];
    const len = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1;
    return [(d[1] - c[1]) / len, -(d[0] - c[0]) / len];
  });
  return p.map((c, i): Pt => {
    const a = normal[(i + p.length - 1) % p.length];
    const b = normal[i];
    const k = w / Math.max(0.2, 1 + a[0] * b[0] + a[1] * b[1]);
    return [c[0] - (a[0] + b[0]) * k, c[1] - (a[1] + b[1]) * k];
  });
}

const EDGE = 0.024;
/** Outline, sides with their light, and the two shadows, as path data. */
function draw(world: Pt[], lift: number) {
  const top = world.map((c): Pt => [c[0], c[1] - lift * 0.1]);
  const body = inset(top, EDGE);
  const rim = inset(top, 0.012);
  const face = inset(top, 0.068);
  return {
    body: path(body),
    sides: body.map((c, i) => {
      const j = (i + 1) % body.length;
      const len = Math.hypot(body[j][0] - c[0], body[j][1] - c[1]) || 1;
      const dot = ((body[j][1] - c[1]) / len) * LIGHT[0] - ((body[j][0] - c[0]) / len) * LIGHT[1];
      return {
        d: path([rim[i], rim[j], face[j], face[i]]),
        fill: dot > 0 ? "#fff" : "#062c33",
        alpha: n3(dot > 0 ? 0.1 + dot * 0.36 : 0.04 - dot * 0.2),
      };
    }),
    low: path(world.map((c): Pt => [c[0] + 0.05, c[1] + 0.075])),
    high: path(world.map((c): Pt => [c[0] + 0.05 + lift * 0.2, c[1] + 0.07 + lift * 0.34])),
  };
}

/* ---------- the pieces in motion ---------- */
type Body = {
  x: number;
  y: number;
  a: number;
  k: number;
  l: number;
  t: number;
  vx: number;
  vy: number;
  va: number;
  vk: number;
  vl: number;
};
const still = (p: Pose): Body => ({
  x: p.x,
  y: p.y,
  a: (p.rot * Math.PI) / 4,
  k: 1,
  l: 0,
  t: 0,
  vx: 0,
  vy: 0,
  va: 0,
  vk: 0,
  vl: 0,
});
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function shapeOf(kind: Kind, pose: Pose, b: Body): Pt[] {
  const flat = place(kind, { x: 0, y: 0, rot: 0, flip: pose.flip });
  const a = b.a + b.t;
  const c = Math.cos(a);
  const q = Math.sin(a);
  const up = 1 + b.l * 0.045;
  const out = flat.map(
    ([x, y]): Pt => [b.x + (x * c - y * q) * up * b.k, b.y + (x * q + y * c) * up],
  );
  return b.k < 0 ? out.reverse() : out;
}

/** The little pictures: every shape fills its button about equally. */
const frame = ([x, y]: Pt) => {
  const k = n3(Math.max(x, y, 2.5) + 0.1);
  return `${-k} ${-k} ${2 * k} ${2 * k}`;
};

const first = scatter(WIDE);

export function Table() {
  const [at, setAt] = useState(0);
  const [view, setView] = useState(WIDE);
  const [chosen, setChosen] = useState(-1);
  const [fit, setFit] = useState<boolean[]>(() => pieces.map(() => false));
  const [won, setWon] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const [hints, setHints] = useState(0);
  const [hint, setHint] = useState<{ piece: number; slot: PieceId } | null>(null);
  const [past, setPast] = useState(0);
  const [said, setSaid] = useState("");

  const svg = useRef<SVGSVGElement>(null);
  const groups = useRef<(SVGGElement | null)[]>([]);
  const lows = useRef<(SVGPathElement | null)[]>([]);
  const poses = useRef<Pose[]>(first);
  const bodies = useRef<Body[]>(first.map(still));
  const head = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const onward = useRef<HTMLButtonElement>(null);
  const history = useRef<Pose[][]>([]);
  const hand = useRef<{
    i: number;
    id: number;
    dx: number;
    dy: number;
    sx: number;
    sy: number;
    moved: boolean;
    before: Pose[];
    vx: number;
    lx: number;
    lt: number;
  } | null>(null);
  const engine = useRef({ raf: 0, last: 0, show: 0, wait: 0, settle: 0 });
  const live = useRef({ at, view, won });
  live.current = { at, view, won };

  const puzzle = puzzles[at];

  /* one frame: springs, then paths */
  const paint = useCallback((now: number) => {
    const { at: which, won: ended } = live.current;
    const p = puzzles[which];
    const { show } = engine.current;
    const t = ended && show ? (now - show) / SHOW : -1;
    pieces.forEach((piece, i) => {
      const b = bodies.current[i];
      let world = shapeOf(piece.kind, poses.current[i], b);
      if (t > 0 && t < 1) {
        // whoever lies in the wing's place moves like a wing
        const own = place(piece.kind, poses.current[i]);
        let role = piece.id;
        let most = 0;
        for (const id of Object.keys(p.parts) as PieceId[]) {
          const share = shared(own, p.parts[id]) / area(p.parts[id]);
          if (share > most) {
            most = share;
            role = id;
          }
        }
        for (const m of alive(p.id, role, t)) {
          world = world.map((c) => {
            const q = m([c[0] + p.shift[0], c[1] + p.shift[1]]);
            return [q[0] - p.shift[0], q[1] - p.shift[1]];
          });
        }
      }
      const look = draw(world, b.l);
      const g = groups.current[i];
      if (!g) return;
      const [high, hit, ring, body, gloss, ...sides] = Array.from(g.children) as SVGPathElement[];
      high.setAttribute("d", look.high);
      high.style.opacity = String(n3(Math.min(1, b.l) * 0.5));
      for (const el of [hit, body, gloss, ring]) el.setAttribute("d", look.body);
      sides.forEach((el, k) => {
        const f = look.sides[k];
        el.setAttribute("d", f.d);
        el.setAttribute("fill", f.fill);
        el.setAttribute("fill-opacity", String(f.alpha));
      });
      const low = lows.current[i];
      low?.setAttribute("d", look.low);
      if (low) low.style.opacity = String(n3(Math.max(0, 1 - b.l)));
    });
  }, []);

  const run = useCallback(() => {
    const e = engine.current;
    if (e.raf) return;
    e.last = performance.now();
    const step = (now: number) => {
      let left = Math.min(0.05, (now - e.last) / 1000);
      e.last = now;
      let busy = false;
      const h = hand.current;
      while (left > 0) {
        const dt = Math.min(left, 1 / 120);
        left -= dt;
        bodies.current.forEach((b, i) => {
          const to = poses.current[i];
          const held = h?.i === i && h.moved;
          const spring = (x: number, v: number, goal: number, k: number, c: number) =>
            v + ((goal - x) * k - v * c) * dt;
          if (held) {
            const f = 1 - Math.exp(-dt * 34);
            b.x += (to.x - b.x) * f;
            b.y += (to.y - b.y) * f;
            b.vx = 0;
            b.vy = 0;
          } else {
            b.vx = spring(b.x, b.vx, to.x, 430, 31);
            b.vy = spring(b.y, b.vy, to.y, 430, 31);
            b.x += b.vx * dt;
            b.y += b.vy * dt;
          }
          b.va = spring(b.a, b.va, (to.rot * Math.PI) / 4, 300, 19);
          b.a += b.va * dt;
          b.vk = spring(b.k, b.vk, 1, 210, 21);
          b.k += b.vk * dt;
          b.vl = spring(b.l, b.vl, h?.i === i ? 1 : 0, 420, 30);
          b.l += b.vl * dt;
          const lean = held ? Math.max(-0.2, Math.min(0.2, h.vx * 0.022)) : 0;
          b.t += (lean - b.t) * (1 - Math.exp(-dt * 11));
        });
      }
      if (h) h.vx *= 0.9;
      bodies.current.forEach((b, i) => {
        const to = poses.current[i];
        const loose =
          Math.abs(b.x - to.x) +
          Math.abs(b.y - to.y) +
          Math.abs(b.a - (to.rot * Math.PI) / 4) +
          Math.abs(b.k - 1) +
          Math.abs(b.t) +
          Math.abs(b.l) +
          (Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.va) + Math.abs(b.vl)) * 0.05;
        if (h?.i === i) busy = true;
        else if (loose < 0.002) bodies.current[i] = still(to);
        else busy = true;
      });
      if (live.current.won && e.show && now - e.show < SHOW) busy = true;
      paint(now);
      e.raf = busy ? requestAnimationFrame(step) : 0;
    };
    e.raf = requestAnimationFrame(step);
  }, [paint]);

  const start = useCallback(() => {
    if (calm()) {
      bodies.current = poses.current.map(still);
      paint(performance.now());
    } else run();
  }, [paint, run]);

  const world = useCallback((i: number) => place(pieces[i].kind, poses.current[i]), []);

  /* what is where now, and is it finished */
  const judge = useCallback(() => {
    const p = puzzles[live.current.at];
    const all = pieces.map((_, i) => world(i));
    const good = all.map(
      (a, i) => within(a, p.goal) && all.every((b, j) => i === j || shared(a, b) < 0.01),
    );
    setFit(good);
    const n = good.filter(Boolean).length;
    setSaid(n === 7 ? "" : `${n} of 7 in place`);
    if (!solved(all, p.goal) || live.current.won) return;
    setWon(true);
    live.current.won = true;
    if (groups.current.some((g) => g === document.activeElement)) {
      requestAnimationFrame(() => onward.current?.focus({ preventScroll: true }));
    }
    setChosen(-1);
    setHint(null);
    setDone((old) => (old.includes(p.id) ? old : [...old, p.id]));
    if (calm()) return;
    clearTimeout(engine.current.wait);
    engine.current.wait = window.setTimeout(() => {
      engine.current.show = performance.now();
      run();
    }, 420);
  }, [run, world]);

  const remember = useCallback((before: Pose[]) => {
    history.current.push(before);
    setPast(history.current.length);
  }, []);

  const click = useCallback(
    (i: number) => {
      const others = pieces.map((_, j) => world(j)).filter((_, j) => j !== i);
      const p = puzzles[live.current.at];
      const near = snap(pieces[i].kind, poses.current[i], others, p.goal);
      if (near) poses.current = poses.current.map((x, j) => (j === i ? near : x));
    },
    [world],
  );

  const change = useCallback(
    (i: number, make: (p: Pose) => Pose) => {
      if (live.current.won) return;
      remember(poses.current);
      poses.current = poses.current.map((p, j) => (j === i ? make(p) : p));
      setHint(null);
      start();
      // the piece looks for its place once you stop turning it
      clearTimeout(engine.current.settle);
      engine.current.settle = window.setTimeout(() => {
        if (hand.current) return;
        click(i);
        judge();
        start();
      }, 260);
    },
    [click, judge, remember, start],
  );

  const spin = useCallback(
    (i: number, by: number) => change(i, (p) => ({ ...p, rot: p.rot + by })),
    [change],
  );
  const flip = useCallback(
    (i: number) => {
      if (live.current.won) return;
      const b = bodies.current[i];
      // the mirror image starts as the old picture seen from behind and swings round
      b.a = -b.a;
      b.va = -b.va;
      b.k = -b.k;
      change(i, (p) => ({ ...p, rot: -p.rot, flip: !p.flip }));
    },
    [change],
  );

  const lay = useCallback(
    (which: number) => {
      const e = engine.current;
      clearTimeout(e.wait);
      clearTimeout(e.settle);
      e.show = 0;
      hand.current = null;
      live.current.won = false;
      live.current.at = which;
      setAt(which);
      setWon(false);
      setHints(0);
      setHint(null);
      setChosen(-1);
      setSaid("");
      setFit(pieces.map(() => false));
      history.current = [];
      setPast(0);
      poses.current = scatter(live.current.view).map((p, i) => ({
        ...p,
        // turn the short way home
        rot: p.rot + 8 * Math.round((poses.current[i].rot - p.rot) / 8),
      }));
      start();
    },
    [start],
  );

  useLayoutEffect(() => {
    const host = svg.current as SVGSVGElement;
    const fitView = () => {
      const b = host.getBoundingClientRect();
      const above = (head.current as HTMLElement).getBoundingClientRect().bottom - b.top;
      const below = (bar.current as HTMLElement).getBoundingClientRect().top - b.top;
      const v = measure(b.width, b.height, above, below);
      const old = live.current.view;
      live.current.view = v;
      setView(v);
      // pieces nobody has moved yet follow the new table, the others stay with the shape
      const was = scatter(old);
      const will = scatter(v);
      const p = puzzles[live.current.at];
      poses.current = poses.current.map((x, i) => {
        const loose = Math.hypot(x.x - was[i].x, x.y - was[i].y) < 0.01;
        const lost = old.tall !== v.tall && !within(place(pieces[i].kind, x), p.goal);
        return loose || lost ? { ...will[i], flip: x.flip } : x;
      });
      bodies.current = poses.current.map(still);
      paint(performance.now());
    };
    fitView();
    const size = new ResizeObserver(fitView);
    size.observe(host);
    const e = engine.current;
    const rest = () => {
      if (!document.hidden) e.last = performance.now();
    };
    document.addEventListener("visibilitychange", rest);
    return () => {
      size.disconnect();
      document.removeEventListener("visibilitychange", rest);
      cancelAnimationFrame(e.raf);
      e.raf = 0;
      clearTimeout(e.wait);
      clearTimeout(e.settle);
    };
  }, [paint]);

  /* ---------- hand ---------- */
  const spot = (e: { clientX: number; clientY: number }): Pt => {
    const b = (svg.current as SVGSVGElement).getBoundingClientRect();
    const k = view.w / b.width;
    return [(e.clientX - b.left) * k - view.w / 2, (e.clientY - b.top) * k - view.top];
  };
  const raise = (i: number) => {
    const g = groups.current[i];
    if (!g || g.nextSibling === null) return;
    const own = document.activeElement === g;
    g.parentNode?.appendChild(g);
    if (own) g.focus({ preventScroll: true });
  };
  const down = (e: PointerEvent<SVGGElement>, i: number) => {
    if (e.button === 2 || won || hand.current) return;
    const [x, y] = spot(e);
    const p = poses.current[i];
    hand.current = {
      i,
      id: e.pointerId,
      dx: p.x - x,
      dy: p.y - y,
      sx: e.clientX,
      sy: e.clientY,
      moved: false,
      before: poses.current,
      vx: 0,
      lx: x,
      lt: e.timeStamp,
    };
    svg.current?.setPointerCapture(e.pointerId);
    clearTimeout(engine.current.settle);
    raise(i);
    setChosen(i);
    start();
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const h = hand.current;
    if (!h || h.id !== e.pointerId) return;
    if (!h.moved && Math.hypot(e.clientX - h.sx, e.clientY - h.sy) < 5) return;
    h.moved = true;
    const [x, y] = spot(e);
    const dt = Math.max(4, e.timeStamp - h.lt) / 1000;
    h.vx = h.vx * 0.7 + ((x - h.lx) / dt) * 0.3;
    h.lx = x;
    h.lt = e.timeStamp;
    const wide = view.w / 2 - 0.4;
    const to = {
      x: Math.max(-wide, Math.min(wide, x + h.dx)),
      y: Math.max(-view.top + 0.4, Math.min(view.h - view.top - 0.4, y + h.dy)),
    };
    poses.current = poses.current.map((p, j) => (j === h.i ? { ...p, ...to } : p));
    start();
  };
  const up = (e: PointerEvent<SVGSVGElement>) => {
    const h = hand.current;
    if (!h || h.id !== e.pointerId) return;
    hand.current = null;
    if (!h.moved) {
      if (e.type === "pointerup") spin(h.i, 1);
      else start();
      return;
    }
    remember(h.before);
    setHint(null);
    click(h.i);
    judge();
    start();
  };

  useEffect(() => {
    // the wheel turns the piece in your hand, otherwise it scrolls the page
    const host = svg.current as SVGSVGElement;
    let saved = 0;
    const wheel = (e: WheelEvent) => {
      const h = hand.current;
      if (!h) return;
      e.preventDefault();
      if (e.timeStamp - saved < 110) return;
      saved = e.timeStamp;
      const by = e.deltaY > 0 ? 1 : -1;
      poses.current = poses.current.map((p, j) => (j === h.i ? { ...p, rot: p.rot + by } : p));
      h.moved = true;
      start();
    };
    // a finger on a piece moves the piece; anywhere else on the table it scrolls the page
    const touch = (e: TouchEvent) => {
      if (!live.current.won && (e.target as Element).closest('[role="button"]')) e.preventDefault();
    };
    host.addEventListener("wheel", wheel, { passive: false });
    host.addEventListener("touchstart", touch, { passive: false });
    return () => {
      host.removeEventListener("wheel", wheel);
      host.removeEventListener("touchstart", touch);
    };
  }, [start]);

  const keys = (e: KeyboardEvent, i: number) => {
    const by = e.shiftKey ? 1 : 0.25;
    const go: Record<string, Pt> = {
      ArrowLeft: [-by, 0],
      ArrowRight: [by, 0],
      ArrowUp: [0, -by],
      ArrowDown: [0, by],
    };
    const k = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (go[e.key]) {
      const [x, y] = go[e.key];
      change(i, (p) => ({ ...p, x: p.x + x, y: p.y + y }));
    } else if (k === "enter" || k === " " || k === "r") spin(i, e.shiftKey ? -1 : 1);
    else if (k === "f") flip(i);
    else return;
    e.preventDefault();
    raise(i);
    setChosen(i);
  };

  /* ---------- buttons ---------- */
  const undo = () => {
    const old = history.current.pop();
    if (!old) return;
    setPast(history.current.length);
    clearTimeout(engine.current.settle);
    poses.current = old;
    setHint(null);
    judge();
    start();
  };

  const help = () => {
    const parts = puzzle.parts;
    if (hint) {
      // asked twice: put it down for them, and clear whatever lies in the way
      remember(poses.current);
      const target = poseOf(pieces[hint.piece].kind, parts[hint.slot]);
      const home = scatter(view);
      poses.current = poses.current.map((p, j) => {
        if (j === hint.piece) {
          const rot = target.rot + 8 * Math.round((p.rot - target.rot) / 8);
          return { ...target, rot };
        }
        return shared(world(j), parts[hint.slot]) > 0.01 ? home[j] : p;
      });
      raise(hint.piece);
      setHint(null);
      judge();
      start();
      return;
    }
    const lies = (i: number, slot: PieceId) =>
      shared(world(i), parts[slot]) > area(parts[slot]) - 0.01;
    const order: PieceId[] = ["l1", "l2", "m", "p", "q", "s1", "s2"];
    const slot = order.find((id) => {
      const kind = pieces.find((x) => x.id === id)?.kind;
      return !pieces.some((x, i) => x.kind === kind && lies(i, id));
    });
    if (!slot) return;
    const kind = pieces.find((x) => x.id === slot)?.kind;
    const piece = pieces.findIndex(
      (x, i) => x.kind === kind && !order.some((id) => parts[id].length && lies(i, id)),
    );
    setHints((n) => n + 1);
    setHint({ piece, slot });
    setChosen(piece);
    setSaid(`${pieces[piece].name} goes there`);
  };

  const next = (at + 1) % puzzles.length;
  const box = `${n3(-view.w / 2)} ${n3(-view.top)} ${n3(view.w)} ${n3(view.h)}`;
  const goalPath = puzzle.goal.parts.map(path).join("");

  return (
    <div className={s.game} data-won={won || undefined}>
      <div className={s.head} ref={head}>
        <div>
          <h2 id="game-tangram-title" key={`${puzzle.id}${won}`}>
            {won ? puzzle.alive : puzzle.make}
          </h2>
          <p role="status">
            {won
              ? hints
                ? `Done, with ${hints} ${hints === 1 ? "hint" : "hints"}.`
                : "Done, without a single hint."
              : said || "Drag the seven pieces into the shape. Tap one to turn it."}
          </p>
        </div>
        <ul className={s.shapes} aria-label="Shapes">
          {puzzles.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                aria-pressed={i === at}
                aria-label={`${p.name}${done.includes(p.id) ? ", done" : ""}`}
                onClick={() => lay(i)}
              >
                <svg viewBox={frame(p.size)} aria-hidden="true">
                  {pieces.map((x) => (
                    <path
                      key={x.id}
                      d={path(p.parts[x.id])}
                      style={done.includes(p.id) ? { fill: x.colour, stroke: x.colour } : undefined}
                    />
                  ))}
                </svg>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot hold a drawing */}
      <svg
        ref={svg}
        className={s.table}
        viewBox={box}
        role="group"
        aria-label="The table with seven pieces. Arrow keys move a piece, Enter turns it, F flips it"
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onContextMenu={(e) => e.preventDefault()}
      >
        <defs>
          <filter id="tangram-low" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="0.045" />
          </filter>
          <filter id="tangram-high" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="0.15" />
          </filter>
          {/* the shape is let into the table, so its rim throws a shadow inwards */}
          <filter id="tangram-in" x="-10%" y="-10%" width="120%" height="120%">
            <feComponentTransfer in="SourceAlpha" result="out">
              <feFuncA type="table" tableValues="1 0" />
            </feComponentTransfer>
            <feOffset in="out" dx="0.06" dy="0.1" />
            <feGaussianBlur stdDeviation="0.075" result="soft" />
            <feFlood floodColor="#011f24" floodOpacity="0.75" />
            <feComposite in2="soft" operator="in" />
            <feComposite in2="SourceAlpha" operator="in" result="rim" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="rim" />
            </feMerge>
          </filter>
          <linearGradient id="tangram-gloss" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".2" />
            <stop offset=".55" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#062c33" stopOpacity=".12" />
          </linearGradient>
        </defs>
        <path className={s.lip} d={goalPath} transform="translate(.035 .05)" />
        <g filter="url(#tangram-in)" className={s.goal} key={puzzle.id}>
          <path d={goalPath} />
        </g>
        {hint && <path className={s.ghost} d={path(puzzle.parts[hint.slot])} />}
        <g filter="url(#tangram-low)" className={s.lows}>
          {pieces.map((x, i) => (
            <path
              key={x.id}
              ref={(el) => {
                lows.current[i] = el;
              }}
              d={draw(shapeOf(x.kind, first[i], still(first[i])), 0).low}
            />
          ))}
        </g>
        <g>
          {pieces.map((x, i) => {
            const look = draw(shapeOf(x.kind, first[i], still(first[i])), 0);
            return (
              // biome-ignore lint/a11y/useSemanticElements: a button cannot live inside a drawing
              <g
                key={x.id}
                ref={(el) => {
                  groups.current[i] = el;
                }}
                className={s.piece}
                role="button"
                tabIndex={won ? -1 : 0}
                aria-label={`${x.name}, ${fit[i] ? "in the shape" : "on the table"}`}
                data-chosen={chosen === i || undefined}
                data-called={hint?.piece === i || undefined}
                onPointerDown={(e) => down(e, i)}
                onContextMenu={() => {
                  setChosen(i);
                  flip(i);
                }}
                onKeyDown={(e) => keys(e, i)}
              >
                <path className={s.high} filter="url(#tangram-high)" d={look.high} />
                <path className={s.hit} d={look.body} />
                <path className={s.ring} d={look.body} />
                <path
                  className={s.body}
                  d={look.body}
                  style={{ fill: x.colour, stroke: x.colour }}
                />
                <path fill="url(#tangram-gloss)" d={look.body} />
                {look.sides.map((f, k) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: the sides of a piece never change order
                  <path key={k} d={f.d} fill={f.fill} fillOpacity={f.alpha} />
                ))}
              </g>
            );
          })}
        </g>
      </svg>

      <div className={s.bar} ref={bar}>
        {won ? (
          <>
            <button type="button" className={s.next} ref={onward} onClick={() => lay(next)}>
              {done.length === puzzles.length
                ? "Once more"
                : `Next, the ${puzzles[next].name.toLowerCase()}`}
              <ArrowRight aria-hidden="true" />
            </button>
            <button type="button" onClick={() => lay(at)}>
              <RotateCcw aria-hidden="true" />
              <span>Again</span>
            </button>
          </>
        ) : (
          <>
            <button type="button" disabled={chosen < 0} onClick={() => spin(chosen, 1)}>
              <RotateCw aria-hidden="true" />
              <span>Turn</span>
            </button>
            <button type="button" disabled={chosen < 0} onClick={() => flip(chosen)}>
              <FlipHorizontal2 aria-hidden="true" />
              <span>Flip</span>
            </button>
            <button type="button" onClick={help}>
              <Lightbulb aria-hidden="true" />
              <span>{hint ? "Place it" : "Hint"}</span>
            </button>
            <button type="button" disabled={!past} onClick={undo}>
              <Undo2 aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button type="button" disabled={!past} onClick={() => lay(at)}>
              <RotateCcw aria-hidden="true" />
              <span>Clear</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
