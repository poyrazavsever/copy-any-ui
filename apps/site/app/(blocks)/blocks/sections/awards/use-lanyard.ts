import { type RefObject, useCallback, useEffect, useRef } from "react";

/**
 * A lanyard: a strap of verlet points with a heavy card on the end.
 * The card is one rigid link from its clip to its centre of mass, so it swings against the strap like the
 * second arm of a double pendulum. The top of the strap sits on a spring that lifts and drops the whole thing.
 */

const LINKS = 12;
const STEP = 1 / 240;
const GRAVITY = 3000;
const DRAG = 0.9962;

type P = { x: number; y: number; px: number; py: number; w: number };

export function useLanyard(refs: {
  stage: RefObject<HTMLDivElement | null>;
  card: RefObject<HTMLDivElement | null>;
  strap: RefObject<SVGSVGElement | null>;
}) {
  const { stage, card, strap } = refs;
  const swapFn = useRef<(done: () => void) => void>((done) => done());

  useEffect(() => {
    const st = stage.current;
    const cd = card.current;
    const sv = strap.current;
    if (!st || !cd || !sv) return;
    const paths = Array.from(sv.querySelectorAll("path"));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cx = 0;
    let len = 200;
    let arm = 200;
    let high = -900;
    const pts: P[] = [];
    const top = { y: 0, v: 0, to: 0 };
    let grab: { gx: number; gy: number; x: number; y: number } | null = null;
    let yaw = 0;
    let yawV = 0;
    let pending: (() => void) | null = null;

    const measure = () => {
      const old = len;
      cx = st.clientWidth / 2;
      len = Math.max(76, (st.clientHeight - cd.offsetHeight) / 2 - 4) + 40;
      arm = cd.offsetHeight * 0.52;
      high = -(len + cd.offsetHeight + 120);
      return old !== len;
    };
    // Lay the strap out in a straight line, leaning by `a` radians.
    const lay = (y0: number, a: number) => {
      pts.length = 0;
      for (let i = 0; i <= LINKS + 1; i++) {
        const d = i <= LINKS ? (len * i) / LINKS : len + arm;
        const x = cx + Math.sin(a) * d;
        const y = y0 - 40 + Math.cos(a) * d;
        pts.push({ x, y, px: x, py: y, w: i === 0 ? 0 : i <= LINKS ? 1 : 0.12 });
      }
    };

    const link = (a: P, b: P, rest: number) => {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const k = (d - rest) / d / (a.w + b.w);
      a.x += dx * k * a.w;
      a.y += dy * k * a.w;
      b.x -= dx * k * b.w;
      b.y -= dy * k * b.w;
    };

    const step = (time: number) => {
      // Never drop faster than the card falls, or the strap goes slack and whips.
      const pull = -210 * (top.y - top.to) - 19 * top.v;
      const falling = pull > 0 && top.y < top.to;
      top.v += Math.max(-9000, falling ? Math.min(pull, GRAVITY * 0.8) : pull) * STEP;
      top.y += top.v * STEP;
      const breeze = Math.sin(time * 0.9) * 26 + Math.sin(time * 0.37) * 18;
      pts[0].x = cx;
      pts[0].y = top.y - 40;
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i];
        const vx = (p.x - p.px) * DRAG;
        const vy = (p.y - p.py) * DRAG;
        p.px = p.x;
        p.py = p.y;
        p.x += vx + breeze * STEP * STEP;
        p.y += vy + GRAVITY * STEP * STEP;
      }
      const clip = pts[LINKS];
      const mass = pts[LINKS + 1];
      const seg = len / LINKS;
      for (let n = 0; n < 26; n++) {
        if (grab) {
          const ux = (mass.x - clip.x) / arm;
          const uy = (mass.y - clip.y) / arm;
          // Where the grabbed spot is now, and how far it is from the hand.
          const ex = (grab.x - (clip.x + ux * grab.gy + uy * grab.gx)) * 0.16;
          const ey = (grab.y - (clip.y + uy * grab.gy - ux * grab.gx)) * 0.16;
          const t = Math.min(1, Math.max(0, grab.gy / arm));
          clip.x += ex * (1 - t);
          clip.y += ey * (1 - t);
          mass.x += ex * t;
          mass.y += ey * t;
        }
        link(clip, mass, arm);
        for (let i = LINKS; i > 0; i--) link(pts[i - 1], pts[i], seg);
      }
      const vx = (mass.x - mass.px) / STEP;
      yawV += (Math.max(-34, Math.min(34, vx * 0.022)) - yaw) * 60 * STEP - yawV * 7 * STEP;
      yaw += yawV * STEP;
    };

    const draw = () => {
      const clip = pts[LINKS];
      const mass = pts[LINKS + 1];
      const a = Math.atan2(clip.x - mass.x, mass.y - clip.y);
      cd.style.transform = `translate3d(${clip.x - cd.offsetWidth / 2}px, ${clip.y}px, 0) rotate(${a}rad) rotateY(${yaw}deg)`;
      cd.style.setProperty("--sheen", `${(yaw * 2.4 + a * 70).toFixed(2)}%`);
      let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < LINKS; i++) {
        const mx = i === LINKS - 1 ? clip.x : (pts[i].x + pts[i + 1].x) / 2;
        const my = i === LINKS - 1 ? clip.y : (pts[i].y + pts[i + 1].y) / 2;
        d += `Q${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
      }
      for (const p of paths) p.setAttribute("d", d);
    };

    measure();
    if (still) {
      const rest = () => {
        measure();
        lay(0, 0);
        draw();
      };
      rest();
      st.dataset.ready = "";
      swapFn.current = (done) => done();
      const ro = new ResizeObserver(rest);
      ro.observe(st);
      return () => ro.disconnect();
    }

    top.y = high;
    lay(high, 0.16);
    draw();
    st.dataset.ready = "";

    let raf = 0;
    let last = 0;
    let acc = 0;
    const frame = (t: number) => {
      acc += Math.min(0.05, (t - last) / 1000);
      last = t;
      while (acc >= STEP) {
        step(t / 1000);
        acc -= STEP;
      }
      if (pending && top.y < high + 60) {
        // Out of sight: change the badge, then let it fall with a little sideways lean.
        pending();
        pending = null;
        top.y = high;
        top.v = 0;
        top.to = 0;
        lay(high, 0.16);
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    swapFn.current = (done) => {
      grab = null;
      pending = done;
      top.to = high - 260;
    };

    const local = (e: PointerEvent) => {
      const r = st.getBoundingClientRect();
      // The hand can stretch the strap only a little past its length.
      const dx = e.clientX - r.left - cx;
      const dy = e.clientY - r.top + 40;
      return { x: cx + dx, y: dy - 40 };
    };
    const down = (e: PointerEvent) => {
      if (pending || e.button !== 0) return;
      const m = local(e);
      const clip = pts[LINKS];
      const mass = pts[LINKS + 1];
      const ux = (mass.x - clip.x) / arm;
      const uy = (mass.y - clip.y) / arm;
      const dx = m.x - clip.x;
      const dy = m.y - clip.y;
      grab = { gy: dx * ux + dy * uy, gx: dx * uy - dy * ux, ...m };
      cd.setPointerCapture(e.pointerId);
      cd.dataset.held = "";
    };
    const move = (e: PointerEvent) => {
      if (grab) Object.assign(grab, local(e));
    };
    const up = () => {
      grab = null;
      delete cd.dataset.held;
    };

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(st);
    const ro = new ResizeObserver(() => {
      const before = cx;
      if (measure() || before !== cx) lay(top.y, 0);
    });
    ro.observe(st);
    cd.addEventListener("pointerdown", down);
    cd.addEventListener("pointermove", move);
    cd.addEventListener("pointerup", up);
    cd.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      cd.removeEventListener("pointerdown", down);
      cd.removeEventListener("pointermove", move);
      cd.removeEventListener("pointerup", up);
      cd.removeEventListener("pointercancel", up);
    };
  }, [stage, card, strap]);

  return useCallback((done: () => void) => swapFn.current(done), []);
}
