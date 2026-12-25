"use client";

import {
  type CSSProperties,
  Fragment,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./poster-lines.module.css";
import type { Word } from "./shows";

type Body = { el: HTMLElement; base: number; w: number; x: number; v: number; home: number };
type Sim = {
  bodies: Body[];
  width: number;
  /** The space between two words, and the room a note asks for. */
  space: number;
  room: number;
  /** Which word carries the note, on which side it opens, and how far it is open. */
  noted: number;
  side: 1 | -1;
  below: boolean;
  opened: number;
  mode: "rest" | "loose" | "leave";
  since: number;
  held: number;
  grip: number;
  pointer: number;
  frame: number;
  last: number;
};

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * One line of the poster. Its words are cars on a rail: they have a width and a weight, they push
 * each other, stop at the ends, and stand apart when a note needs room.
 */
export function Rail({
  index,
  layout,
  lines,
  show,
  dir,
  open,
  shift,
  onRead,
  onBelow,
}: {
  index: number;
  layout: "wide" | "tall";
  lines: Word[][];
  show: number;
  dir: 1 | -1;
  open: boolean;
  shift: number;
  onRead: (layout: "wide" | "tall", rail: number) => void;
  onBelow: (below: boolean) => void;
}) {
  const [now, setNow] = useState({ show, turn: 0 });
  const line = useRef<HTMLSpanElement>(null);
  const rail = useRef<HTMLSpanElement>(null);
  const noteEl = useRef<HTMLSpanElement>(null);
  const live = useRef({ show, dir, open });
  live.current = { show, dir, open };
  const press = useRef({ id: -1, x: 0, word: -1, moved: false });
  const hover = useRef({ x: 0, y: 0 });
  const sim = useRef<Sim>({
    bodies: [],
    width: 0,
    space: 0,
    room: 0,
    noted: -1,
    side: 1,
    below: false,
    opened: 0,
    mode: "rest",
    since: 0,
    held: -1,
    grip: 0,
    pointer: 0,
    frame: 0,
    last: 0,
  });

  const words = lines[now.show];
  const noted = words.findIndex((x) => x.note);
  const note = words[noted]?.note;

  /** Puts words and note where the simulation says they are. */
  const paint = useCallback(() => {
    const m = sim.current;
    for (const b of m.bodies) b.el.style.transform = `translate3d(${b.x - b.base}px,0,0)`;
    const n = noteEl.current;
    const b = m.bodies[m.noted];
    if (!n || !b) return;
    const next = m.bodies[m.noted + m.side];
    let seen = m.opened;
    let x: number;
    if (m.below) x = Math.max(0, Math.min(b.x, m.width - n.offsetWidth));
    else {
      // The neighbour uncovers the note as it rolls away.
      const gap = !next
        ? m.room
        : m.side === 1
          ? next.x - b.x - b.w - m.space
          : b.x - next.x - next.w - m.space;
      seen = Math.min(seen, Math.max(0, gap / m.room));
      x = m.side === 1 ? b.x + b.w + m.space : b.x - m.room;
    }
    n.dataset.below = String(m.below);
    n.style.transform = `translate3d(${x}px,0,0)`;
    const cut = `${(1 - seen) * 100}%`;
    n.style.clipPath = m.below
      ? `inset(0 0 ${cut} 0)`
      : m.side === 1
        ? `inset(0 ${cut} 0 0)`
        : `inset(0 0 0 ${cut})`;
    n.style.visibility = seen > 0.01 ? "visible" : "hidden";
  }, []);

  /** The least distance between word i and the next one (or the ends of the rail for -1 and last). */
  const apart = useCallback((i: number, amount: number) => {
    const m = sim.current;
    const last = m.bodies.length - 1;
    let d = i < 0 || i === last ? 0 : m.space;
    if (!m.below && m.noted >= 0 && i === (m.side === 1 ? m.noted : m.noted - 1))
      d += m.room * amount;
    return d;
  }, []);

  /** Where every word wants to stand: at home, moved as little as the note demands. */
  const goals = useCallback(() => {
    const m = sim.current;
    const amount = live.current.open ? 1 : 0;
    const g = m.bodies.map((b) => b.home);
    const n = g.length;
    const from = Math.max(0, m.noted);
    // The word being read stays put if it can; its neighbours give way first.
    const fit = () => {
      for (let i = from + 1; i < n; i++)
        g[i] = Math.max(g[i], g[i - 1] + m.bodies[i - 1].w + apart(i - 1, amount));
      for (let i = from - 1; i >= 0; i--)
        g[i] = Math.min(g[i], g[i + 1] - m.bodies[i].w - apart(i, amount));
    };
    fit();
    let edge = m.width - apart(n - 1, amount);
    for (let i = n - 1; i >= 0; i--) {
      g[i] = Math.min(g[i], edge - m.bodies[i].w);
      edge = g[i] - apart(i - 1, amount);
    }
    edge = apart(-1, amount);
    for (let i = 0; i < n; i++) {
      g[i] = Math.max(g[i], edge);
      edge = g[i] + m.bodies[i].w + apart(i, amount);
    }
    return g;
  }, [apart]);

  const step = useCallback(
    (time: number) => {
      const m = sim.current;
      const dt = Math.min(0.032, Math.max(0.001, (time - m.last) / 1000));
      m.last = time;
      const { open: wanted, dir: way } = live.current;
      let busy = false;

      if (m.mode === "leave") {
        // Departure: the first car pulls, the next ones follow as their couplings tighten.
        const t = (time - m.since) / 1000;
        let gone = true;
        m.opened = Math.max(0, m.opened - dt * 6);
        m.bodies.forEach((b, i) => {
          const order = way === 1 ? m.bodies.length - 1 - i : i;
          if (t > order * 0.09) {
            b.v += way * m.width * 5.2 * dt;
            b.x += b.v * dt;
          }
          if (way === 1 ? b.x < m.width + m.space * 2 : b.x + b.w > -m.space * 2) gone = false;
        });
        paint();
        if (gone) {
          m.frame = 0;
          setNow((n) => ({ show: live.current.show, turn: n.turn + 1 }));
        } else m.frame = requestAnimationFrame(step);
        return;
      }

      const g = m.mode === "rest" ? goals() : null;
      m.bodies.forEach((b, i) => {
        if (i === m.held) {
          const to = Math.max(0, Math.min(m.width - b.w, m.pointer - m.grip));
          const x = b.x + (to - b.x) * (1 - Math.exp(-dt * 26));
          b.v = b.v * 0.6 + ((x - b.x) / dt) * 0.4;
          b.x = x;
        } else {
          if (g) b.v += ((g[i] - b.x) * 88 - b.v * 16.5) * dt;
          else b.v *= Math.exp(-dt * 3.4);
          b.x += b.v * dt;
        }
      });

      // Bumps: heavier words give way less, the held one not at all.
      const near = m.bodies.every((b, i) => !g || Math.abs(g[i] - b.x) < m.width * 0.12);
      const to = wanted && near ? 1 : 0;
      m.opened += (to - m.opened) * (1 - Math.exp(-dt * (to ? 7 : 12)));
      if (Math.abs(to - m.opened) < 0.002) m.opened = to;
      else busy = true;

      const inside = m.bodies.every((b) => b.x > -1 && b.x + b.w < m.width + 1);
      for (let pass = 0; pass < 6; pass++) {
        for (let i = 0; i < m.bodies.length - 1; i++) {
          const a = m.bodies[i];
          const b = m.bodies[i + 1];
          const need = m.mode === "loose" ? apart(i, m.opened) : m.space * 0.72;
          const over = a.x + a.w + need - b.x;
          if (over <= 0) continue;
          const ma = i === m.held ? 0 : 1 / a.w;
          const mb = i + 1 === m.held ? 0 : 1 / b.w;
          a.x -= (over * ma) / (ma + mb);
          b.x += (over * mb) / (ma + mb);
          const hit = a.v - b.v;
          if (hit > 0) {
            const j = (hit * 1.18) / (ma + mb);
            a.v -= j * ma;
            b.v += j * mb;
          }
        }
        if (m.mode !== "loose" && !inside) continue;
        // Buffers at both ends of the rail; the push travels back through the words.
        const n = m.bodies.length;
        let edge = apart(-1, m.mode === "loose" ? m.opened : 0);
        for (let i = 0; i < n; i++) {
          const b = m.bodies[i];
          if (b.x < edge) {
            b.x = edge;
            if (b.v < 0) b.v *= -0.22;
          }
          edge = b.x + b.w + (m.mode === "loose" ? apart(i, m.opened) : 0);
          if (m.mode !== "loose") edge = 0;
        }
        edge = m.width - apart(n - 1, m.mode === "loose" ? m.opened : 0);
        for (let i = n - 1; i >= 0; i--) {
          const b = m.bodies[i];
          if (b.x + b.w > edge) {
            b.x = edge - b.w;
            if (b.v > 0) b.v *= -0.22;
          }
          edge = m.mode === "loose" ? b.x - apart(i - 1, m.opened) : m.width;
        }
      }

      const still = m.bodies.every(
        (b, i) => Math.abs(b.v) < 4 && (!g || Math.abs(g[i] - b.x) < 0.3),
      );
      if (m.mode === "loose") {
        for (const b of m.bodies) b.home = b.x;
        if (m.held < 0 && still) m.mode = "rest";
        busy = true;
      } else if (still && g) {
        m.bodies.forEach((b, i) => {
          b.x = g[i];
          b.v = 0;
        });
      } else busy = true;

      paint();
      m.frame = busy ? requestAnimationFrame(step) : 0;
    },
    [apart, goals, paint],
  );

  const run = useCallback(() => {
    const m = sim.current;
    if (!m.bodies.length) return;
    if (calm()) {
      // No travel: everything stands where it would have come to rest.
      if (m.mode === "leave") {
        setNow((n) => ({ show: live.current.show, turn: n.turn + 1 }));
        return;
      }
      if (m.held >= 0) m.bodies[m.held].home = m.pointer - m.grip;
      m.opened = live.current.open ? 1 : 0;
      const g = goals();
      m.bodies.forEach((b, i) => {
        b.x = g[i];
        b.v = 0;
        if (m.held >= 0) b.home = g[i];
      });
      paint();
      return;
    }
    if (m.frame) return;
    m.last = performance.now();
    m.frame = requestAnimationFrame(step);
  }, [goals, paint, step]);

  /** Picks the side with room for the note; without room beside the word it goes below. */
  const place = useCallback(() => {
    const m = sim.current;
    const b = m.bodies[m.noted];
    if (!b) return;
    const after = m.bodies.slice(m.noted + 1).reduce((t, x) => t + x.w + m.space, 0);
    const before = m.bodies.slice(0, m.noted).reduce((t, x) => t + x.w + m.space, 0);
    m.below = before + b.w + after + m.room > m.width;
    if (m.opened < 0.02) {
      const right = m.width - b.home - b.w - after;
      const left = b.home - before;
      m.side = right >= m.room || left < m.room ? 1 : -1;
    }
    if (live.current.open) onBelow(m.below);
  }, [onBelow]);

  const measure = useCallback(() => {
    const el = rail.current;
    const m = sim.current;
    if (!el?.offsetWidth) return false;
    m.width = el.offsetWidth;
    m.space = Number.parseFloat(getComputedStyle(el).fontSize) * 0.22;
    m.noted = noted;
    m.room = (noteEl.current?.offsetWidth ?? 0) + m.space * 0.6;
    m.bodies = [...el.querySelectorAll<HTMLElement>("[data-word]")].map((w) => {
      const base = w.offsetLeft;
      return { el: w, base, w: w.offsetWidth, x: base, v: 0, home: base };
    });
    return true;
  }, [noted]);

  // A new train pulls in: it starts beyond the edge and brakes on its spring.
  useIsoLayout(() => {
    const m = sim.current;
    if (!measure()) {
      m.bodies = [];
      return;
    }
    m.mode = "rest";
    m.held = -1;
    m.opened = 0;
    place();
    if (now.turn && !calm()) {
      const way = live.current.dir;
      for (const b of m.bodies) {
        b.x = b.home - way * m.width * 1.08;
        b.v = way * m.width * 2.6;
      }
      paint();
    }
    run();
  }, [now]);

  useEffect(() => {
    const m = sim.current;
    if (show === now.show && m.mode !== "leave") return;
    if (!m.bodies.length) {
      setNow((n) => ({ show, turn: n.turn + 1 }));
      return;
    }
    if (m.mode === "leave") return;
    // Rails leave one after the other, from the top.
    const t = setTimeout(
      () => {
        m.mode = "leave";
        m.held = -1;
        m.since = performance.now();
        for (const b of m.bodies) b.v = 0;
        run();
      },
      calm() ? 0 : index * 65,
    );
    return () => clearTimeout(t);
  }, [show, now, index, run]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: opening and closing is what wakes the rail
  useEffect(() => {
    if (sim.current.mode === "leave") return;
    place();
    run();
  }, [open, place, run]);

  useEffect(() => {
    // The outer line stays while trains come and go, so it is the one to watch.
    const el = line.current;
    if (!el) return;
    let known = "";
    let gone = false;
    const again = () => {
      if (gone || sim.current.mode === "leave") return;
      if (!measure()) {
        sim.current.bodies = [];
        return;
      }
      sim.current.mode = "rest";
      place();
      run();
      paint();
    };
    const ro = new ResizeObserver(() => {
      const size = `${el.offsetWidth} ${el.offsetHeight}`;
      if (size === known) return;
      known = size;
      again();
    });
    ro.observe(el);
    document.fonts.ready.then(again);
    return () => {
      gone = true;
      ro.disconnect();
    };
  }, [measure, paint, place, run]);

  useEffect(
    () => () => {
      cancelAnimationFrame(sim.current.frame);
      sim.current.frame = 0;
    },
    [],
  );

  const wordAt = (e: PointerEvent) => {
    const el = (e.target as Element).closest<HTMLElement>("[data-word]");
    return el ? sim.current.bodies.findIndex((b) => b.el === el) : -1;
  };

  function down(e: PointerEvent<HTMLElement>) {
    const i = wordAt(e);
    if (i < 0 || e.button || sim.current.mode === "leave") return;
    press.current = { id: e.pointerId, x: e.clientX, word: i, moved: false };
  }

  function move(e: PointerEvent<HTMLElement>) {
    const p = press.current;
    const m = sim.current;
    if (p.id === e.pointerId) {
      const left = rail.current?.getBoundingClientRect().left ?? 0;
      if (!p.moved && Math.abs(e.clientX - p.x) > 5 && m.mode !== "leave") {
        p.moved = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        m.held = p.word;
        m.grip = p.x - left - m.bodies[p.word].x;
        m.mode = "loose";
        onRead(layout, note ? index : -1);
      }
      if (p.moved) {
        m.pointer = e.clientX - left;
        run();
      }
      return;
    }
    // Only a hand that moves can point: words that slide under a resting cursor stay quiet.
    if (e.pointerType !== "mouse" || e.buttons || !note) return;
    if (Math.hypot(e.clientX - hover.current.x, e.clientY - hover.current.y) < 4) return;
    hover.current = { x: e.clientX, y: e.clientY };
    if (wordAt(e) >= 0) onRead(layout, index);
  }

  function up(e: PointerEvent<HTMLElement>) {
    const p = press.current;
    if (p.id !== e.pointerId) return;
    if (!p.moved && e.type === "pointerup" && note) onRead(layout, index);
    p.id = -1;
    sim.current.held = -1;
    if (calm()) sim.current.mode = "rest";
    run();
  }

  /** The keyboard's way to shove a word along its rail. */
  function key(e: KeyboardEvent<HTMLElement>) {
    const way = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const m = sim.current;
    const i = m.bodies.findIndex((b) => b.el === e.currentTarget);
    if (!way || i < 0 || m.mode === "leave") return;
    e.preventDefault();
    if (calm()) {
      m.bodies[i].home += way * m.space * 3;
      run();
      m.bodies[i].home = m.bodies[i].x;
      return;
    }
    m.mode = "loose";
    m.bodies[i].v += way * m.width * 0.5;
    run();
  }

  const free = 1 - words.reduce((t, x) => t + x.at, 0);
  const noteId = `poster-${layout}-${index}`;

  return (
    <span
      ref={line}
      className={s.rail}
      data-shift={shift || undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <span ref={rail} className={s.track} key={now.turn}>
        {words.map((x, i) => (
          <Fragment key={x.text}>
            {i > 0 && <span className={s.space}> </span>}
            <span className={s.slack} style={{ "--part": x.at } as CSSProperties} />
            {x.note ? (
              <button
                type="button"
                className={s.word}
                data-word=""
                aria-describedby={noteId}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && onRead(layout, index)}
                onClick={() => onRead(layout, index)}
                onKeyDown={key}
              >
                {x.text}
              </button>
            ) : (
              <span className={s.word} data-word="">
                {x.text}
              </span>
            )}
          </Fragment>
        ))}
        <span className={s.slack} style={{ "--part": Math.max(0, free) } as CSSProperties} />
      </span>
      {note && (
        <span ref={noteEl} id={noteId} role="note" className={s.note} key={`note-${now.turn}`}>
          {note.art && (
            <svg viewBox="0 0 64 64" className={s.art} aria-hidden="true">
              {note.art}
            </svg>
          )}
          <span className={s.text}>{note.text}</span>
        </span>
      )}
    </span>
  );
}
