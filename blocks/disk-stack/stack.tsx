"use client";

import { Volume2, VolumeX } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { Disk, DiskDefs } from "./disk";
import s from "./disk-stack.module.css";
import { releases } from "./releases";
import { clack, wake, whir } from "./sound";

type Mode = "hand" | "drag" | "queue" | "enter" | "in" | "leave";
type Body = {
  mode: Mode;
  /** x, y in pixels from the middle of the hand; r in degrees; k scale; tx, ty the tilt in 3D. */
  p: number[];
  v: number[];
  since: number;
  from: number;
};

const STEP = 0.34;
const count = releases.length;
const fanned = (t: number, d: number) => ({ x: t * STEP * d, y: t * t * 0.026 * d, r: t * 6.5 });
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export function DiskStack() {
  const [loaded, setLoaded] = useState<number | null>(count - 1);
  const [typed, setTyped] = useState(999);
  const [busy, setBusy] = useState(false);
  const [near, setNear] = useState(false);
  const [sound, setSound] = useState(false);

  const stage = useRef<HTMLDivElement>(null);
  const hand = useRef<HTMLDivElement>(null);
  const drive = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const disks = useRef<(HTMLButtonElement | null)[]>([]);
  const api = useRef<{ insert: (i: number) => void; eject: () => void } | null>(null);
  const loud = useRef(false);

  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const quiet = calm();
    const bodies: Body[] = releases.map((_, i) => ({
      mode: i === count - 1 ? "in" : "hand",
      p: [0, 0, 0, 1, 0, 0],
      v: [0, 0, 0, 0, 0, 0],
      since: 0,
      from: 0,
    }));
    let d = 260;
    const goal = { x: 0, line: 0, scale: 1, seat: 0 };
    let raf = 0;
    let last = 0;
    let over = -1;
    const pointer = { x: 0, y: 0 };
    let grab: { i: number; dx: number; dy: number; sx: number; sy: number; moved: boolean } | null =
      null;
    let waiting = -1;
    let typing = 0;
    let isNear = false;

    const half = (k: number) => (d * 1.02 * k) / 2;

    const measure = () => {
      const h = hand.current?.getBoundingClientRect();
      const q = slot.current?.getBoundingClientRect();
      const el = disks.current[0];
      if (!h || !q || !el) return;
      d = el.offsetWidth;
      goal.scale = (q.width * 0.965) / d;
      goal.x = q.left + q.width / 2 - (h.left + h.width / 2);
      goal.line = q.top + q.height / 2 - (h.top + h.height / 2);
      // How far the disk still looks out of the slot once it has clicked in.
      goal.seat = goal.line + half(goal.scale) - d * goal.scale * 0.33;
    };

    /** Where a disk in the hand wants to be, given the pointer and the disks that are left. */
    const place = (i: number) => {
      const left = bodies
        .map((b, j) => (b.mode === "hand" || b.mode === "drag" ? j : -1))
        .filter((j) => j >= 0);
      const n = left.length;
      const at = left.indexOf(i);
      const f = left.indexOf(over);
      // All six together sit a little closer, so the fan never grows wider.
      const spot = fanned((at - (n - 1) / 2) * Math.min(1, 4.3 / (n - 1)), d);
      if (f >= 0 && !grab?.moved) {
        const away = at - f;
        if (away > 0) spot.x += d * 0.3 * Math.exp(-(away - 1) * 0.55);
        if (away < 0) spot.x -= d * 0.1 * Math.exp((away + 1) * 0.55);
        spot.r += Math.sign(away) * 2.5;
        if (away === 0) {
          spot.y -= d * 0.15;
          spot.r *= 0.45;
        }
      }
      return spot;
    };

    const paint = (i: number) => {
      const el = disks.current[i];
      if (!el) return;
      const b = bodies[i];
      const [x, y, r, k, tx, ty] = b.p;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) perspective(1100px) rotateX(${tx.toFixed(2)}deg) rotateY(${ty.toFixed(2)}deg) rotate(${r.toFixed(2)}deg) scale(${k.toFixed(4)})`;
      // The light stands still in the room: it crosses the plastic when the disk moves or turns.
      el.style.setProperty(
        "--light",
        `${clamp(ty * 9 + r * 3.4 + (x / d) * 16 - 6, -130, 130).toFixed(1)}%`,
      );
    };

    const layer = (i: number) => {
      const el = disks.current[i];
      if (!el) return;
      const m = bodies[i].mode;
      el.style.zIndex =
        m === "in" || m === "enter" || m === "leave" ? "2" : m === "hand" ? `${10 + i}` : "40";
      el.dataset.mode = m;
    };
    const change = (i: number, mode: Mode, now = performance.now()) => {
      bodies[i].mode = mode;
      bodies[i].since = now;
      bodies[i].from = bodies[i].p[1];
      layer(i);
    };

    const say = (i: number) => {
      cancelAnimationFrame(typing);
      const total =
        releases[i].name.length +
        releases[i].date.length +
        releases[i].notes.reduce((sum, note) => sum + note.text.length + 4, 0);
      if (quiet) {
        setTyped(999);
        return;
      }
      setTyped(0);
      const start = performance.now() + 420;
      const tick = (now: number) => {
        const shown = Math.max(0, Math.floor((now - start) / 9.5));
        setTyped(shown >= total ? 999 : shown);
        if (shown < total) typing = requestAnimationFrame(tick);
      };
      typing = requestAnimationFrame(tick);
    };

    const seated = (i: number) => {
      change(i, "in");
      bodies[i].v.fill(0);
      setLoaded(i);
      say(i);
      if (loud.current) {
        clack();
        whir();
      }
      if (quiet) return;
      setBusy(true);
      setTimeout(() => setBusy(false), 1500);
      drive.current?.animate(
        [
          { transform: "translateY(0)" },
          { transform: "translateY(5px)", offset: 0.12 },
          { transform: "translateY(-1.5px)", offset: 0.34 },
          { transform: "translate(0.6px, 0)", offset: 0.5 },
          { transform: "translate(-0.6px, 0.4px)", offset: 0.62 },
          { transform: "translate(0.4px, -0.3px)", offset: 0.76 },
          { transform: "translate(0)" },
        ],
        { duration: 620, easing: "linear" },
      );
    };

    const eject = () => {
      const i = bodies.findIndex((b) => b.mode === "in");
      if (i < 0) return;
      cancelAnimationFrame(typing);
      setLoaded(null);
      setBusy(false);
      if (loud.current) clack();
      if (quiet) {
        change(i, "hand");
      } else {
        change(i, "leave");
        bodies[i].v[1] = -d * 7;
        drive.current?.animate(
          [
            { transform: "translateY(0)" },
            { transform: "translateY(4px)" },
            { transform: "translateY(0)" },
          ],
          { duration: 260, easing: "ease-out" },
        );
      }
      run();
    };

    const insert = (i: number) => {
      if (bodies[i].mode === "in" || bodies[i].mode === "enter") return;
      const inside = bodies.findIndex(
        (b) => b.mode === "in" || b.mode === "enter" || b.mode === "queue",
      );
      over = -1;
      if (inside >= 0 && inside !== i) {
        if (bodies[inside].mode === "in") eject();
        else change(inside, bodies[inside].mode === "enter" ? "leave" : "hand");
      }
      if (quiet) {
        for (const [j, b] of bodies.entries()) if (b.mode === "leave") change(j, "hand");
        seated(i);
      } else change(i, "queue");
      run();
    };

    const spring = (b: Body, n: number, to: number, stiff: number, damp: number, dt: number) => {
      b.v[n] += ((to - b.p[n]) * stiff - b.v[n] * damp) * dt;
      b.p[n] += b.v[n] * dt;
      const tiny = n === 3 ? 0.0004 : 0.04;
      return Math.abs(to - b.p[n]) > tiny || Math.abs(b.v[n]) > tiny * 14;
    };

    const advance = (i: number, now: number, dt: number) => {
      const b = bodies[i];
      if (b.mode === "in") {
        b.p = [goal.x, goal.seat, 0, goal.scale, 0, 0];
        return false;
      }
      if (b.mode === "enter") {
        // Slides against the felt, slows before the end, then the latch pulls it down.
        const t = clamp((now - b.since) / 470, 0, 1);
        const push =
          t < 0.8 ? 0.86 * (1 - (1 - t / 0.8) ** 2.2) : 0.86 + 0.14 * ((t - 0.8) / 0.2) ** 2;
        b.p[1] = b.from + (goal.seat - b.from) * push;
        for (const [n, to] of [
          [0, goal.x],
          [2, 0],
          [3, goal.scale],
          [4, 0],
          [5, 0],
        ])
          b.p[n] += (to - b.p[n]) * Math.min(1, dt * 26);
        if (t >= 1) seated(i);
        return true;
      }
      if (b.mode === "leave") {
        b.v[1] += d * 6 * dt;
        b.p[1] += b.v[1] * dt;
        b.p[2] += dt * -16;
        if (b.p[1] + half(goal.scale) < goal.line - 8 || now - b.since > 700)
          change(i, "hand", now);
        return true;
      }
      const above = goal.line - half(goal.scale) - 10;
      if (b.mode === "queue") {
        const clear = !bodies.some((o) => o.mode === "leave");
        spring(b, 0, goal.x, 230, 27, dt);
        spring(b, 1, clear ? above : above - d * 0.3, 210, 25, dt);
        spring(b, 2, 0, 200, 24, dt);
        spring(b, 3, goal.scale, 200, 26, dt);
        spring(b, 4, 0, 200, 24, dt);
        spring(b, 5, clamp(b.v[0] * 0.012, -22, 22), 160, 20, dt);
        const there = Math.abs(b.p[0] - goal.x) < d * 0.03 && Math.abs(b.p[1] - above) < d * 0.05;
        if (clear && there && Math.abs(b.p[2]) < 2.5) change(i, "enter", now);
        return true;
      }
      if (b.mode === "drag" && grab) {
        const x = pointer.x + grab.dx;
        const y = pointer.y + grab.dy;
        const bottom = y + half(goal.scale);
        const pull = clamp(
          1.5 - Math.hypot(x - goal.x, (bottom - goal.line) * 0.8) / (d * 0.5),
          0,
          1,
        );
        if (pull > 0.15 !== isNear) {
          isNear = pull > 0.15;
          setNear(isNear);
        }
        spring(b, 0, x + (goal.x - x) * pull * 0.72, 420, 34, dt);
        spring(b, 1, y, 420, 34, dt);
        spring(b, 2, clamp(b.v[0] * 0.016, -24, 24) * (1 - pull), 150, 13, dt);
        spring(
          b,
          3,
          1.04 + (goal.scale - 1.04) * clamp(1 - (goal.x - x) / (goal.x || 1), pull, 1),
          190,
          22,
          dt,
        );
        spring(b, 4, clamp(b.v[1] * -0.012, -20, 20), 150, 15, dt);
        spring(b, 5, clamp(b.v[0] * 0.012, -24, 24), 150, 15, dt);
        // Pushed down through the slot: the drive takes it from the hand.
        if (
          Math.abs(b.p[0] - goal.x) < d * 0.24 &&
          bottom > goal.line + d * 0.04 &&
          bottom < goal.line + d * 0.7
        ) {
          grab = null;
          isNear = false;
          setNear(false);
          insert(i);
        }
        return true;
      }
      const to = place(i);
      const weight = 1 + (count - i) * 0.05;
      const lit = over === i;
      let moving = false;
      moving = spring(b, 0, to.x, 150 / weight, 17, dt) || moving;
      moving = spring(b, 1, to.y, 170 / weight, 17, dt) || moving;
      moving = spring(b, 2, to.r + clamp(b.v[0] * 0.008, -9, 9), 130 / weight, 12, dt) || moving;
      moving = spring(b, 3, lit ? 1.04 : 1, 200, 20, dt) || moving;
      const lean = lit ? clamp((pointer.x - b.p[0]) / d, -0.7, 0.7) : 0;
      const nod = lit ? clamp((pointer.y - b.p[1]) / d, -0.7, 0.7) : 0;
      moving = spring(b, 4, nod * -15, 150, 15, dt) || moving;
      moving = spring(b, 5, lean * 24, 150, 15, dt) || moving;
      return moving;
    };

    const frame = (now: number) => {
      raf = 0;
      // The first frame can carry a time from just before it was asked for.
      let left = clamp((now - last) / 1000, 0.004, 0.05);
      last = now;
      let moving = false;
      if (quiet) {
        for (const [i, b] of bodies.entries()) {
          const to = place(i);
          b.p =
            b.mode === "in"
              ? [goal.x, goal.seat, 0, goal.scale, 0, 0]
              : [to.x, to.y, to.r, 1, 0, 0];
          if (b.mode === "drag" && grab)
            b.p = [pointer.x + grab.dx, pointer.y + grab.dy, 0, 1, 0, 0];
        }
      } else {
        while (left > 0.0001) {
          const dt = Math.min(left, 1 / 120);
          left -= dt;
          moving = false;
          for (let i = 0; i < count; i++) moving = advance(i, now, dt) || moving;
        }
      }
      for (let i = 0; i < count; i++) paint(i);
      if (moving) raf = requestAnimationFrame(frame);
    };
    const run = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const locate = (e: PointerEvent) => {
      const h = hand.current?.getBoundingClientRect();
      if (!h) return;
      pointer.x = e.clientX - (h.left + h.width / 2);
      pointer.y = e.clientY - (h.top + h.height / 2);
    };
    const indexOf = (target: EventTarget | null) => {
      const el = target instanceof Element ? target.closest<HTMLButtonElement>(`.${s.disk}`) : null;
      return el ? disks.current.indexOf(el) : -1;
    };

    const move = (e: PointerEvent) => {
      locate(e);
      if (grab) {
        const far = Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy);
        const b = bodies[grab.i];
        if (!grab.moved && far > 6) {
          grab.moved = true;
          if (b.mode === "in") {
            // Pulled out by hand: the same as the eject button.
            grab = null;
            eject();
            return;
          }
          change(grab.i, "drag");
        }
        run();
        return;
      }
      if (e.pointerType !== "mouse") return;
      const i = indexOf(e.target);
      const next = i >= 0 && bodies[i].mode === "hand" ? i : -1;
      if (next !== over || next >= 0) {
        over = next;
        run();
      }
    };
    const down = (e: PointerEvent) => {
      const i = indexOf(e.target);
      if (i < 0 || e.button !== 0) return;
      const m = bodies[i].mode;
      if (m !== "hand" && m !== "in") return;
      locate(e);
      grab = {
        i,
        dx: bodies[i].p[0] - pointer.x,
        dy: bodies[i].p[1] - pointer.y,
        sx: e.clientX,
        sy: e.clientY,
        moved: false,
      };
      if (m === "hand") over = i;
      disks.current[i]?.setPointerCapture(e.pointerId);
      run();
    };
    const up = (e: PointerEvent) => {
      if (!grab) return;
      const { i, moved } = grab;
      grab = null;
      if (moved && bodies[i].mode === "drag") {
        waiting = i;
        const b = bodies[i];
        const bottom = b.p[1] + half(goal.scale);
        const close =
          Math.abs(b.p[0] - goal.x) < d * 0.55 &&
          bottom > goal.line - d * 0.75 &&
          bottom < goal.line + d * 1.4;
        if (close && e.type === "pointerup") insert(i);
        else change(i, "hand");
      }
      isNear = false;
      setNear(false);
      if (e.pointerType !== "mouse") over = -1;
      run();
    };
    const click = (e: MouseEvent) => {
      const i = indexOf(e.target);
      if (i < 0) return;
      // The click that ends a drag is not a press.
      if (waiting === i && e.detail > 0) {
        waiting = -1;
        return;
      }
      waiting = -1;
      if (bodies[i].mode === "in") eject();
      else if (bodies[i].mode === "hand") insert(i);
    };
    const leave = () => {
      if (grab) return;
      over = -1;
      run();
    };
    const focus = (e: FocusEvent) => {
      const i = indexOf(e.target);
      if (i < 0 || !disks.current[i]?.matches(":focus-visible")) return;
      over = bodies[i].mode === "hand" ? i : -1;
      pointer.x = bodies[i].p[0];
      pointer.y = bodies[i].p[1];
      run();
    };

    const settle = () => {
      measure();
      for (const [i, b] of bodies.entries()) {
        if (b.mode === "hand") {
          const to = place(i);
          b.p = [to.x, to.y, to.r, 1, 0, 0];
          b.v.fill(0);
        }
        advance(i, performance.now(), 0);
        paint(i);
        layer(i);
      }
    };
    settle();
    root.dataset.ready = "true";
    const sizes = new ResizeObserver(settle);
    sizes.observe(root);
    api.current = { insert, eject };

    root.addEventListener("pointermove", move);
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointerup", up);
    root.addEventListener("pointercancel", up);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("click", click);
    root.addEventListener("focusin", focus);
    root.addEventListener("focusout", leave);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(typing);
      sizes.disconnect();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointerup", up);
      root.removeEventListener("pointercancel", up);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("click", click);
      root.removeEventListener("focusin", focus);
      root.removeEventListener("focusout", leave);
    };
  }, []);

  const toggleSound = useCallback(() => {
    loud.current = !loud.current;
    if (loud.current) {
      wake();
      clack();
    }
    setSound(loud.current);
  }, []);

  const release = loaded === null ? null : releases[loaded];
  // Hands out the typed letters line by line.
  let rest = typed;
  const type = (text: string) => {
    const shown = text.slice(0, Math.max(0, rest));
    const hidden = text.slice(shown.length);
    const writing = rest > 0 && hidden.length > 0;
    rest -= text.length;
    return (
      <>
        {shown}
        {writing && <i className={s.caret} />}
        {hidden && <span className={s.untyped}>{hidden}</span>}
      </>
    );
  };

  return (
    <div ref={stage} className={s.stage}>
      <DiskDefs />
      <div ref={hand} className={s.hand}>
        {releases.map((r, i) => {
          const spot = fanned(Math.min(i, count - 2) - (count - 2) / 2, 1);
          return (
            <button
              key={r.id}
              ref={(el) => {
                disks.current[i] = el;
              }}
              type="button"
              className={s.disk}
              data-skin={r.skin}
              data-mode={i === count - 1 ? "in" : "hand"}
              aria-pressed={loaded === i}
              aria-label={`${r.id} ${r.name}, ${r.date}`}
              style={
                {
                  zIndex: 10 + i,
                  transform: `translate(calc(var(--d) * ${spot.x}), calc(var(--d) * ${spot.y})) rotate(${spot.r}deg)`,
                } as CSSProperties
              }
            >
              <Disk release={r} />
            </button>
          );
        })}
      </div>

      <div className={s.unit}>
        <div className={s.lid}>
          <div ref={slot} className={s.slot} data-near={near || undefined} />
        </div>
        <div ref={drive} className={s.drive}>
          <div className={s.lip} />
          <div className={s.bezel}>
            <div className={s.screen} data-off={!release || undefined}>
              {release ? (
                <article aria-label={`Release ${release.id}`}>
                  <h2 className={s.heading}>
                    <span>{release.id}</span> {type(release.name)}
                  </h2>
                  <p className={s.date}>{type(release.date)}</p>
                  <ul className={s.notes}>
                    {release.notes.map((note) => (
                      <li key={note.text}>
                        <span className={s.kind}>{type(note.kind)}</span>
                        <span>{type(note.text)}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ) : (
                <p className={s.empty}>
                  No disk
                  <i className={s.caret} data-blink />
                </p>
              )}
            </div>
          </div>
          <div className={s.panel}>
            <span className={s.lamp} data-on={busy || undefined} />
            <span className={s.badge}>Oddtape</span>
            <button
              type="button"
              className={s.sound}
              aria-pressed={sound}
              aria-label="Drive sound"
              onClick={toggleSound}
            >
              {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
            </button>
            <button
              type="button"
              className={s.eject}
              aria-disabled={!release}
              onClick={() => api.current?.eject()}
            >
              Eject
            </button>
          </div>
        </div>
      </div>
      <p className={s.srOnly} role="status">
        {release
          ? `Release ${release.id}, ${release.name}, is in the drive.`
          : "The drive is empty."}
      </p>
    </div>
  );
}
