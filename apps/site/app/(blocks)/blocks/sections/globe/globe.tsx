"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./globe.module.css";
import { FIRST_ROW, LAND_ROWS, ROW_STEP } from "./land";

const cities = [
  { name: "Gdańsk", lat: 54.4, lon: 18.7, role: "Foundry and dock", note: "Since 1974" },
  { name: "Lisbon", lat: 38.7, lon: -9.1, role: "Service yard, Alcântara", note: "38 winches" },
  { name: "Cape Town", lat: -33.9, lon: 18.4, role: "Trawler refits", note: "21 winches" },
  { name: "Santos", lat: -23.9, lon: -46.3, role: "Port tugs", note: "54 winches" },
  { name: "Vancouver", lat: 49.3, lon: -123.1, role: "Log barges", note: "17 winches" },
  { name: "Busan", lat: 35.1, lon: 129, role: "Shipyard supply", note: "112 winches" },
];
const routes: [number, number][] = [
  [0, 3],
  [0, 5],
  [1, 4],
  [0, 2],
  [5, 4],
  [2, 5],
  [3, 1],
  [2, 3],
];

const RAD = Math.PI / 180;
const DRIFT = 5 * RAD; // idle turn, radians per second
const HOLD = 7; // seconds a chosen city stays put
const ARC_STEPS = 56;
const ARC_EVERY = 1.05;
const ARC_LIFE = 2.6;

type Vec = [number, number, number];
const toVec = (lat: number, lon: number): Vec => [
  Math.cos(lat * RAD) * Math.sin(lon * RAD),
  Math.sin(lat * RAD),
  Math.cos(lat * RAD) * Math.cos(lon * RAD),
];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

function landDots() {
  const out: number[] = [];
  LAND_ROWS.forEach((row, r) => {
    const lat = FIRST_ROW + r * ROW_STEP;
    const cols = Math.round((360 * Math.cos(lat * RAD)) / ROW_STEP);
    let c = 0;
    row.split(".").forEach((run, i) => {
      const n = Number(run);
      if (i % 2)
        for (let k = c; k < c + n; k++) out.push(...toVec(lat, -180 + ((k + 0.5) * 360) / cols));
      c += n;
    });
  });
  return new Float32Array(out);
}

/** Great circle between two cities, lifted off the surface in the middle. */
function arcPoints(a: Vec, b: Vec): Vec[] {
  const angle = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
  return Array.from({ length: ARC_STEPS + 1 }, (_, i) => {
    const t = i / ARC_STEPS;
    const p = Math.sin((1 - t) * angle) / Math.sin(angle);
    const q = Math.sin(t * angle) / Math.sin(angle);
    const lift = 1 + Math.sin(t * Math.PI) * angle * 0.14;
    return [0, 1, 2].map((k) => ((a[k] ?? 0) * p + (b[k] ?? 0) * q) * lift) as Vec;
  });
}

const spots = cities.map((c) => toVec(c.lat, c.lon));
const home = (i: number) => ({
  // A chosen city stops a little right of centre, on the side its label is on.
  turn: -(cities[i]?.lon ?? 0) * RAD + 0.42,
  tilt: clamp((cities[i]?.lat ?? 0) * 0.55, -30, 32) * RAD,
});

export function Globe() {
  const [selected, setSelected] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const discRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const goTo = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const disc = discRef.current;
    const label = labelRef.current;
    const ctx = canvas?.getContext("2d");
    if (!box || !canvas || !disc || !label || !ctx) return;

    const css = getComputedStyle(canvas);
    const color = (name: string) => css.getPropertyValue(name).trim();
    const accent = color("--sec-accent");
    const accentFg = color("--sec-accent-fg");
    const rim = color("--sec-rim");
    const sphere = color("--sec-sphere");
    const line = color("--sec-line");
    const fg = color("--sec-fg");

    const dots = landDots();
    const arcs = routes.map(([a, b]) => arcPoints(spots[a] as Vec, spots[b] as Vec));
    const still = matchMedia("(prefers-reduced-motion: reduce)");

    let w = 0;
    let h = 0;
    let cx = 0;
    let cy = 0;
    let R = 1;
    let tag = { x: 0, y: 0, w: 0, h: 0, below: false };
    let shell: HTMLCanvasElement | null = null;

    let { turn, tilt } = home(0);
    turn -= 0.5;
    let spin = 1.5; // enters fast, then settles into the idle drift
    let nod = 0;
    let goal: { turn: number; tilt: number } | null = null;
    let hold = 0;
    let current = 0;
    let lead = 0; // how far the leader line has been drawn
    let clock = 0;
    let last = 0;
    let raf = 0;
    let visible = true;
    let drag: { x: number; y: number; t: number; moved: number } | null = null;

    const project = (p: Vec): Vec => {
      const st = Math.sin(turn);
      const ct = Math.cos(turn);
      const x = p[0] * ct + p[2] * st;
      const z = p[2] * ct - p[0] * st;
      const y = p[1] * Math.cos(tilt) - z * Math.sin(tilt);
      return [cx + x * R, cy - y * R, p[1] * Math.sin(tilt) + z * Math.cos(tilt)];
    };

    const select = (i: number) => {
      if (i === current) return;
      current = i;
      lead = 0;
      setSelected(i);
    };

    /** Rim light and dark body never change while turning, so they are painted once per size. */
    const paintShell = (dpr: number) => {
      const size = R * 2.5;
      const c = document.createElement("canvas");
      c.width = c.height = Math.ceil(size * dpr);
      const g = c.getContext("2d");
      if (!g) return null;
      g.scale(dpr, dpr);
      const m = size / 2;
      const ring = g.createRadialGradient(m, m, R * 0.8, m, m, R * 1.12);
      const at = (r: number) => (r - 0.8) / 0.32;
      ring.addColorStop(0, "transparent");
      ring.addColorStop(at(0.93), `color-mix(in srgb, ${accent} 16%, transparent)`);
      ring.addColorStop(at(0.985), `color-mix(in srgb, ${accent} 78%, transparent)`);
      ring.addColorStop(at(0.998), rim);
      ring.addColorStop(at(1.006), `color-mix(in srgb, ${accent} 50%, transparent)`);
      ring.addColorStop(at(1.03), `color-mix(in srgb, ${accent} 13%, transparent)`);
      ring.addColorStop(1, "transparent");
      g.fillStyle = ring;
      g.fillRect(0, 0, size, size);
      const sweep = g.createConicGradient(0, m, m);
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const top = Math.max(0, Math.cos(a + 0.95)) ** 3;
        const low = Math.max(0, Math.cos(a - 2.35)) ** 5 * 0.6;
        sweep.addColorStop(i / 48, `rgba(0,0,0,${Math.min(1, 0.07 + top + low)})`);
      }
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = sweep;
      g.fillRect(0, 0, size, size);
      g.globalCompositeOperation = "destination-over";
      g.fillStyle = sphere;
      g.beginPath();
      g.arc(m, m, R, 0, Math.PI * 2);
      g.fill();
      return c;
    };

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const b = box.getBoundingClientRect();
      const d = disc.getBoundingClientRect();
      const l = label.getBoundingClientRect();
      w = b.width;
      h = b.height;
      R = d.width / 2;
      cx = d.left - b.left + R;
      cy = d.top - b.top + R;
      tag = {
        x: l.left - b.left,
        y: l.top - b.top,
        w: l.width,
        h: l.height,
        below: l.top > d.top + d.height * 0.8,
      };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      shell = paintShell(dpr);
      draw();
    };

    const step = (dt: number) => {
      clock += dt;
      if (clock > 0.5) lead = Math.min(1, lead + dt / 0.75);
      if (drag) return;
      if (goal) {
        // Critically damped spring: starts from whatever speed the globe has now.
        const k = 3.6;
        const dx = wrap(goal.turn - turn);
        spin += (k * k * dx - 2 * k * spin) * dt;
        nod += (k * k * (goal.tilt - tilt) - 2 * k * nod) * dt;
        if (Math.abs(dx) < 0.004 && Math.abs(spin) < 0.01) {
          hold += dt;
          if (hold > HOLD) goal = null;
        }
      } else {
        spin += (DRIFT - spin) * (1 - Math.exp(-dt * 1.5));
        nod *= Math.exp(-dt * 2.2);
      }
      turn += spin * dt;
      tilt = clamp(tilt + nod * dt, -1.1, 1.1);

      // When the labelled city turns out of sight, hand the label to one that is coming into view.
      if (!goal && project(spots[current] as Vec)[2] < 0.16) {
        const next = spots
          .map((p, i) => ({ i, p: project(p) }))
          .filter((o) => o.i !== current && o.p[2] > 0.35)
          .sort((a, b) => a.p[0] - b.p[0])[0];
        if (next) select(next.i);
      }
    };

    const drawArc = (points: Vec[], from: number, to: number, alpha: number) => {
      ctx.strokeStyle = accent;
      let prev: Vec | null = null;
      for (let i = 0; i <= ARC_STEPS; i++) {
        const t = i / ARC_STEPS;
        if (t < from || t > to) {
          prev = null;
          continue;
        }
        const p = project(points[i] as Vec);
        const hidden = p[2] < 0 && Math.hypot(p[0] - cx, p[1] - cy) < R;
        if (prev && !hidden) {
          ctx.globalAlpha = alpha * (0.12 + 0.88 * ((t - from) / Math.max(0.01, to - from)) ** 1.6);
          ctx.beginPath();
          ctx.moveTo(prev[0], prev[1]);
          ctx.lineTo(p[0], p[1]);
          ctx.stroke();
        }
        prev = hidden ? null : p;
      }
      return prev;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const intro = still.matches ? 1 : clamp(clock / 1.1);
      ctx.globalAlpha = intro;
      if (shell) ctx.drawImage(shell, cx - R * 1.25, cy - R * 1.25, R * 2.5, R * 2.5);

      const st = Math.sin(turn);
      const ct = Math.cos(turn);
      const sn = Math.sin(tilt);
      const cs = Math.cos(tilt);
      const base = clamp(R / 185, 1, 2);
      ctx.fillStyle = accent;
      for (let i = 0; i < dots.length; i += 3) {
        const px = dots[i] ?? 0;
        const py = dots[i + 1] ?? 0;
        const pz = dots[i + 2] ?? 0;
        const flat = pz * ct - px * st;
        const z = py * sn + flat * cs;
        if (z < 0.03) continue;
        const x = px * ct + pz * st;
        const y = py * cs - flat * sn;
        // Light comes from the upper right, like the rim.
        const lit = 0.46 + 0.5 * clamp(0.5 + x * 0.45 + y * 0.6) + 0.16 * z;
        ctx.globalAlpha = intro * lit * Math.min(1, z * 3.5);
        const size = base * (0.62 + 0.38 * z);
        ctx.fillRect(cx + x * R - size / 2, cy - y * R - size / 2, size, size);
      }

      ctx.lineCap = "round";
      ctx.lineWidth = clamp(R / 180, 1.2, 1.8);
      if (still.matches) {
        for (const a of arcs.slice(0, 4)) drawArc(a, 0, 1, 0.6);
      } else {
        for (let i = 0; i < arcs.length; i++) {
          const t = (clock - 0.9 - i * ARC_EVERY) % (arcs.length * ARC_EVERY);
          if (t < 0 || t > ARC_LIFE) continue;
          const u = t / ARC_LIFE;
          const front = 1 - (1 - clamp(u / 0.62)) ** 3;
          const back = clamp((u - 0.3) / 0.7) ** 2;
          const tip = drawArc(arcs[i] as Vec[], back, front, 1);
          if (tip && front < 0.99) {
            ctx.globalAlpha = 1;
            ctx.fillStyle = rim;
            ctx.beginPath();
            ctx.arc(tip[0], tip[1], ctx.lineWidth * 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      spots.forEach((p, i) => {
        const [x, y, z] = project(p);
        if (z < 0.04) return;
        const on = i === current;
        const r = (on ? 11 : 6) * clamp(R / 260, 0.72, 1.15);
        ctx.globalAlpha = intro * Math.min(1, z * 6);
        ctx.fillStyle = on ? accent : fg;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = accentFg;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.38, 0, Math.PI * 2);
        ctx.fill();
        if (on) drawLeader(x, y, r);
      });
      ctx.globalAlpha = 1;
    };

    /** Marker to label in right angles: sideways on wide screens, downwards on phones. */
    const drawLeader = (x: number, y: number, r: number) => {
      const run = 1 - (1 - clamp(lead / 0.6)) ** 3;
      const open = 1 - (1 - clamp((lead - 0.5) / 0.5)) ** 3;
      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (tag.below) {
        const yy = Math.round(tag.y) + 0.5;
        const xx = Math.round(x) + 0.5;
        ctx.moveTo(xx, y + r + 5);
        ctx.lineTo(xx, y + r + 5 + (yy - y - r - 5) * run);
        if (open) {
          ctx.moveTo(xx + (Math.min(xx, tag.x) - xx) * open, yy);
          ctx.lineTo(xx + (Math.max(xx, tag.x + tag.w) - xx) * open, yy);
        }
      } else {
        const xx = Math.round(tag.x) + 0.5;
        const yy = Math.round(y) + 0.5;
        ctx.moveTo(x + r + 6, yy);
        ctx.lineTo(x + r + 6 + (xx - x - r - 6) * run, yy);
        if (open) {
          const top = yy + (Math.min(yy, tag.y) - yy) * open;
          const low = yy + (Math.max(yy, tag.y + tag.h) - yy) * open;
          ctx.moveTo(xx + 18 * open, top);
          ctx.lineTo(xx, top);
          ctx.lineTo(xx, low);
          ctx.lineTo(xx + 18 * open, low);
        }
      }
      ctx.stroke();
    };

    const frame = (now: number) => {
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 0.016;
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (still.matches) {
        ({ turn, tilt } = home(current));
        lead = 1;
        draw();
      } else if (visible) raf = requestAnimationFrame(frame);
    };

    goTo.current = (i) => {
      select(i);
      goal = home(i);
      hold = 0;
      if (still.matches) run();
    };

    const down = (e: PointerEvent) => {
      if (e.button) return;
      disc.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: 0 };
      goal = null;
      spin = nod = 0;
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = (e.clientX - drag.x) / R;
      const dy = (e.clientY - drag.y) / R;
      const dt = Math.max(0.004, (e.timeStamp - drag.t) / 1000);
      turn += dx;
      tilt = clamp(tilt + dy, -1.1, 1.1);
      spin = spin * 0.6 + clamp(dx / dt, -9, 9) * 0.4;
      nod = nod * 0.6 + clamp(dy / dt, -5, 5) * 0.4;
      drag = {
        x: e.clientX,
        y: e.clientY,
        t: e.timeStamp,
        moved: drag.moved + Math.abs(dx) + Math.abs(dy),
      };
      if (still.matches) draw();
    };
    const up = (e: PointerEvent) => {
      if (!drag) return;
      const tapped = drag.moved * R < 6;
      if (e.timeStamp - drag.t > 80 || still.matches) spin = nod = 0;
      drag = null;
      if (!tapped || e.type === "pointercancel") return;
      const b = box.getBoundingClientRect();
      const near = spots
        .map((p, i) => {
          const q = project(p);
          return { i, z: q[2], d: Math.hypot(q[0] + b.left - e.clientX, q[1] + b.top - e.clientY) };
        })
        .filter((o) => o.z > 0 && o.d < 26)
        .sort((a, c) => a.d - c.d)[0];
      if (near) goTo.current(near.i);
    };

    disc.addEventListener("pointerdown", down);
    disc.addEventListener("pointermove", move);
    disc.addEventListener("pointerup", up);
    disc.addEventListener("pointercancel", up);
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      run();
    });
    io.observe(box);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      still.removeEventListener("change", run);
      disc.removeEventListener("pointerdown", down);
      disc.removeEventListener("pointermove", move);
      disc.removeEventListener("pointerup", up);
      disc.removeEventListener("pointercancel", up);
    };
  }, []);

  const city = cities[selected] ?? cities[0];

  return (
    <div ref={boxRef} className={s.box}>
      <div aria-hidden="true">
        <canvas ref={canvasRef} className={s.canvas} />
      </div>
      <div ref={discRef} className={s.disc} aria-hidden="true" />
      <div ref={labelRef} className={s.label}>
        <div key={city?.name} className={s.labelText}>
          <p className={s.city}>{city?.name}</p>
          <p>{city?.role}</p>
          <p className={s.note}>{city?.note}</p>
        </div>
      </div>
      <ul className={s.list} aria-label="Ports">
        {cities.map((c, i) => (
          <li key={c.name}>
            <button
              type="button"
              aria-pressed={i === selected}
              className={s.port}
              style={{ "--i": i } as CSSProperties}
              onClick={() => goTo.current(i)}
            >
              {c.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
