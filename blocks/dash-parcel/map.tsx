"use client";

import { LocateFixed, Minus, Plus } from "lucide-react";
import { type RefObject, useEffect, useRef } from "react";
import { avenues, HEIGHT, lanes, parks, routes, streets, WIDTH, water } from "./city";
import s from "./dash-parcel.module.css";
import { type Parcel, places } from "./data";
import { along, flight, lines, type View } from "./path";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const soft = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
const MAX = 3.2;

type Props = {
  parcel: Parcel;
  /** Goes up by one to drive the route again. */
  run: number;
  /** What lies over the map: the free part in between is where the route has to fit. */
  panel: RefObject<HTMLElement | null>;
  strip: RefObject<HTMLElement | null>;
  onDrive: (share: number) => void;
};

/** The first view, so the page is right before any script has run (1440 by 900). */
const first: View = { x: 1500, y: 905, z: 0.6 };
const put = (x: number, y: number) =>
  `translate(${((x - first.x) * first.z + 720).toFixed(1)} ${((y - first.y) * first.z + 450).toFixed(1)})`;

export function CityMap({ parcel, run, panel, strip, onDrive }: Props) {
  const box = useRef<HTMLElement>(null);
  const world = useRef<SVGGElement>(null);
  const done = useRef<SVGPathElement>(null);
  const van = useRef<SVGGElement>(null);
  const pin = useRef<SVGGElement>(null);
  const depot = useRef<SVGGElement>(null);
  const doors = useRef<SVGGElement>(null);
  const names = useRef<SVGGElement>(null);
  const report = useRef(onDrive);
  report.current = onDrive;
  const api = useRef<{
    go: (p: Parcel, first: boolean) => void;
    zoom: (by: number) => void;
    home: () => void;
  }>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const view = { ...first };
    let now: Parcel | null = null;
    let far = 0;
    let size = { w: 1, h: 1, left: 0, right: 0, top: 0, bottom: 0 };
    let fly: { path: ReturnType<typeof flight>; t: number; ms: number } | null = null;
    let drive: { from: number; to: number; t: number; ms: number } | null = null;
    let glide = { x: 0, y: 0 };
    let heading: number | null = null;
    let seen = true;
    let frame = 0;
    let last = 0;
    let free = false;

    const measure = () => {
      const m = el.getBoundingClientRect();
      const over = (n: HTMLElement | null) => n?.getBoundingClientRect() ?? null;
      const [p, t] = [over(panel.current), over(strip.current)];
      const wide = p && p.left < m.right && p.top < m.top + 60 && p.right < m.left + m.width * 0.6;
      size = {
        w: m.width,
        h: m.height,
        left: wide ? p.right - m.left : 0,
        right: 0,
        top: 0,
        bottom: t && t.top < m.bottom ? m.bottom - t.top : 0,
      };
    };
    const least = () =>
      Math.max((size.w - size.left) / WIDTH, (size.h - size.bottom) / HEIGHT, 0.2);
    const hold = (v: View) => {
      v.z = clamp(v.z, least(), MAX);
      const [x, y] = [size.w / 2 / v.z, size.h / 2 / v.z];
      // The map may end under the list and under the strip; mirrored copies lie there.
      v.x = clamp(v.x, x - size.left / v.z, WIDTH - x);
      v.y = clamp(v.y, y, HEIGHT - y + size.bottom / v.z);
      return v;
    };
    const fit = (p: Parcel): View => {
      const pts = lines[p.id].points;
      const [xs, ys] = [pts.map((q) => q[0]), pts.map((q) => q[1])];
      const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
      const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
      const small = size.w < 700;
      const pad = small ? { x: 34, top: 74, bottom: 34 } : { x: 90, top: 92, bottom: 64 };
      // The big name stands to the right of the pin and needs its own room.
      const name = small ? 150 : 270;
      const [w, h] = [size.w - size.left - pad.x * 2, size.h - size.bottom - pad.top - pad.bottom];
      let z = clamp(Math.min(w / (x1 - x0), h / (y1 - y0)), least(), 1.5);
      const end = pts[pts.length - 1][0];
      const right = Math.max(x1, end + name / z);
      z = clamp(Math.min(w / (right - x0), z), least(), 1.5);
      const mid = size.left + pad.x + w / 2;
      const midY = pad.top + h / 2;
      return hold({
        x: (x0 + right) / 2 - (mid - size.w / 2) / z,
        y: (y0 + y1) / 2 - (midY - size.h / 2) / z,
        z,
      });
    };

    const paint = () => {
      if (!now) return;
      const { x, y, z } = view;
      const [ox, oy] = [size.w / 2 - x * z, size.h / 2 - y * z];
      const at = (px: number, py: number) =>
        `translate(${(px * z + ox).toFixed(2)} ${(py * z + oy).toFixed(2)})`;
      world.current?.setAttribute("transform", `translate(${ox} ${oy}) scale(${z})`);

      const line = lines[now.id];
      const here = along(line, far * line.length);
      const gone = line.points
        .slice(0, here.i + 1)
        .map((p) => p.join(" "))
        .join("L");
      done.current?.setAttribute("d", `M${gone}L${here.x} ${here.y}`);

      // The van looks a little ahead and a little back, so it leans through corners.
      const reach = 9 / z;
      const a = along(line, far * line.length - reach);
      const b = along(line, far * line.length + reach);
      const goal = Math.atan2(b.y - a.y, b.x - a.x);
      if (heading === null) heading = goal;
      const turn = Math.atan2(Math.sin(goal - heading), Math.cos(goal - heading));
      heading += turn * (drive || !frame ? 0.45 : 1);
      van.current?.setAttribute(
        "transform",
        `${at(here.x, here.y)} rotate(${((heading * 180) / Math.PI).toFixed(1)})`,
      );
      van.current?.setAttribute("visibility", far > 0.999 && now.done ? "hidden" : "visible");

      const [sx, sy] = line.points[0];
      const [ex, ey] = line.points[line.points.length - 1];
      depot.current?.setAttribute("transform", at(sx, sy));
      pin.current?.setAttribute("transform", at(ex, ey));
      now.stops.forEach((k, i) => {
        const g = doors.current?.children[i];
        const p = along(line, k * line.length);
        g?.setAttribute("transform", at(p.x, p.y));
        g?.toggleAttribute("data-done", far >= k);
      });

      // Small names give way to the big one.
      const big = { x: ex * z + ox, y: ey * z + oy, w: size.w < 700 ? 170 : 290 };
      const list = names.current?.children;
      places.forEach((p, i) => {
        const g = list?.[i];
        if (!g) return;
        const [px, py] = [p.x * z + ox, p.y * z + oy];
        g.setAttribute("transform", `translate(${px.toFixed(1)} ${py.toFixed(1)})`);
        const hit = px > big.x - 60 && px < big.x + big.w && Math.abs(py - big.y + 24) < 46;
        g.toggleAttribute("data-off", hit || p.name === now?.to);
      });
      el.style.setProperty("--fine", clamp((z - 0.2) / 0.3, 0, 1).toFixed(2));
    };

    const tick = (t: number) => {
      const ms = Math.min(40, t - (last || t));
      last = t;
      let busy = false;
      if (fly) {
        fly.t = Math.min(1, fly.t + ms / fly.ms);
        Object.assign(view, hold(fly.path.at(soft(fly.t))));
        if (fly.t === 1) fly = null;
        busy = true;
      } else if (Math.hypot(glide.x, glide.y) > 0.01) {
        const slow = Math.exp(-ms / 260);
        view.x -= (glide.x * ms) / view.z;
        view.y -= (glide.y * ms) / view.z;
        glide = { x: glide.x * slow, y: glide.y * slow };
        hold(view);
        busy = true;
      }
      if (drive) {
        drive.t += ms;
        const k = clamp(drive.t / drive.ms, 0, 1);
        far =
          drive.from + (drive.to - drive.from) * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
        if (k === 1) drive = null;
        busy = true;
        report.current(far);
      } else if (now && !now.done && !now.leaves && far < 1 && !still.matches) {
        // From here on time runs, one minute every four seconds.
        far = Math.min(1, far + ms / (now.minutes * 4000));
        report.current(far);
        busy = true;
      }
      paint();
      frame = busy && seen ? requestAnimationFrame(tick) : 0;
      if (!frame) last = 0;
    };
    const wake = () => {
      if (!frame && seen) frame = requestAnimationFrame(tick);
    };
    const travel = (to: View, slow = 1) => {
      glide = { x: 0, y: 0 };
      if (still.matches) {
        Object.assign(view, to);
        paint();
        return;
      }
      const path = flight({ ...view }, to, size.w);
      fly = { path, t: 0, ms: clamp(path.S * 620, 420, 1700) * slow };
      wake();
    };

    api.current = {
      go(p, start) {
        measure();
        const same = now?.id === p.id;
        now = p;
        free = false;
        heading = null;
        const to = fit(p);
        if (start) Object.assign(view, to);
        else if (!same || !fly) travel(to);
        const length = lines[p.id].length;
        if (still.matches || !p.at) {
          drive = null;
          far = p.at;
        } else {
          far = 0;
          // It sets off while the map is still coming down.
          drive = {
            from: 0,
            to: p.at,
            t: start ? -500 : -(fly?.ms ?? 0) * 0.55,
            ms: 1100 + p.at * length * 0.85,
          };
        }
        report.current(far);
        paint();
        wake();
      },
      zoom(by) {
        free = true;
        const mid = { x: (size.left + size.w) / 2, y: (size.h - size.bottom) / 2 };
        travel(about(mid.x, mid.y, view.z * by), 0.8);
      },
      home() {
        if (!now) return;
        free = false;
        travel(fit(now));
      },
    };
    // The view at another zoom with the same spot under the pointer.
    const about = (px: number, py: number, zoom: number): View => {
      const z = clamp(zoom, least(), MAX);
      const [dx, dy] = [px - size.w / 2, py - size.h / 2];
      return hold({ x: view.x + dx / view.z - dx / z, y: view.y + dy / view.z - dy / z, z });
    };

    const hands = new Map<number, { x: number; y: number }>();
    let stamp = 0;
    const local = (e: PointerEvent | MouseEvent) => {
      const m = el.getBoundingClientRect();
      return { x: e.clientX - m.left, y: e.clientY - m.top };
    };
    const down = (e: PointerEvent) => {
      if (e.button || (e.target as Element).closest("button")) return;
      el.setPointerCapture(e.pointerId);
      hands.set(e.pointerId, local(e));
      fly = null;
      free = true;
      glide = { x: 0, y: 0 };
      stamp = e.timeStamp;
      el.dataset.drag = "";
    };
    const move = (e: PointerEvent) => {
      const old = hands.get(e.pointerId);
      if (!old) return;
      const p = local(e);
      const [dx, dy] = [p.x - old.x, p.y - old.y];
      if (hands.size === 2) {
        const other = [...hands].find(([id]) => id !== e.pointerId)?.[1] ?? p;
        const by =
          Math.hypot(p.x - other.x, p.y - other.y) /
          Math.max(20, Math.hypot(old.x - other.x, old.y - other.y));
        Object.assign(view, about((p.x + other.x) / 2, (p.y + other.y) / 2, view.z * by));
        view.x -= dx / 2 / view.z;
        view.y -= dy / 2 / view.z;
      } else {
        view.x -= dx / view.z;
        view.y -= dy / view.z;
        const ms = Math.max(4, e.timeStamp - stamp);
        glide = { x: glide.x * 0.6 + (dx / ms) * 0.4, y: glide.y * 0.6 + (dy / ms) * 0.4 };
        stamp = e.timeStamp;
      }
      hold(view);
      hands.set(e.pointerId, p);
      if (!frame) paint();
    };
    const up = (e: PointerEvent) => {
      if (!hands.delete(e.pointerId)) return;
      if (e.timeStamp - stamp > 70 || still.matches || hands.size) glide = { x: 0, y: 0 };
      if (!hands.size) delete el.dataset.drag;
      wake();
    };
    const wheel = (e: WheelEvent) => {
      // A page that scrolls keeps its wheel; pinching on a trackpad always zooms.
      const page = document.documentElement;
      if (!e.ctrlKey && page.scrollHeight > page.clientHeight + 1) return;
      e.preventDefault();
      fly = null;
      free = true;
      const p = local(e);
      Object.assign(
        view,
        about(p.x, p.y, view.z * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016))),
      );
      if (!frame) paint();
    };
    const twice = (e: MouseEvent) => {
      if ((e.target as Element).closest("button")) return;
      const p = local(e);
      free = true;
      travel(about(p.x, p.y, view.z * 1.8), 0.8);
    };
    const keys = (e: KeyboardEvent) => {
      if (e.target !== el) return;
      const step = 120 / view.z;
      const by: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      };
      if (by[e.key])
        travel(hold({ ...view, x: view.x + by[e.key][0], y: view.y + by[e.key][1] }), 0.6);
      else if (e.key === "+" || e.key === "=") api.current?.zoom(1.5);
      else if (e.key === "-") api.current?.zoom(1 / 1.5);
      else if (e.key === "0") api.current?.home();
      else return;
      if (by[e.key]) free = true;
      e.preventDefault();
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("dblclick", twice);
    el.addEventListener("keydown", keys);
    const ro = new ResizeObserver(() => {
      measure();
      if (now && !free && !fly) Object.assign(view, fit(now));
      else hold(view);
      paint();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake();
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      frame = 0;
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("dblclick", twice);
      el.removeEventListener("keydown", keys);
    };
  }, [panel, strip]);

  const started = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new run drives the same parcel again
  useEffect(() => {
    api.current?.go(parcel, !started.current);
    started.current = true;
  }, [parcel, run]);

  const line = lines[parcel.id];
  const [sx, sy] = line.points[0];
  const [ex, ey] = line.points[line.points.length - 1];
  const here = along(line, parcel.at * line.length);
  const gone = `M${line.points
    .slice(0, here.i + 1)
    .map((p) => p.join(" "))
    .join("L")}L${here.x.toFixed(1)} ${here.y.toFixed(1)}`;
  const next = along(line, parcel.at * line.length + 12);
  const nose = (Math.atan2(next.y - here.y, next.x - here.x) * 180) / Math.PI;
  return (
    <section
      ref={box}
      className={s.map}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: the map moves with the arrow keys
      tabIndex={0}
      aria-label={`Map of Varnholm with the route to ${parcel.street}. Arrow keys move it, plus and minus zoom.`}
    >
      <svg aria-hidden="true">
        <g ref={world} transform={`${put(0, 0)} scale(${first.z})`}>
          <g id="varnholm">
            <path d={parks} className={s.parks} />
            <path d={water} className={s.water} fillRule="evenodd" />
            <g className={s.roads}>
              <path d={lanes} className={s.lanes} />
              <path d={streets} className={s.streets} />
              <path d={avenues} className={s.kerb} />
              <path d={avenues} className={s.avenues} />
            </g>
          </g>
          <use href="#varnholm" transform="scale(-1 1)" />
          <use href="#varnholm" transform={`translate(0 ${HEIGHT * 2}) scale(1 -1)`} />
          <path d={routes[parcel.id]} className={s.ahead} />
          <path ref={done} className={s.gone} d={gone} />
        </g>
        <g ref={names} className={s.names}>
          {places.map((p) => (
            <g key={p.name} transform={put(p.x, p.y)} data-kind={p.kind}>
              <text>{p.kind === "small" ? p.name.toUpperCase() : p.name}</text>
            </g>
          ))}
        </g>
        <g ref={doors} key={parcel.id} className={s.doors}>
          {parcel.stops.map((k) => {
            const p = along(line, k * line.length);
            return (
              <g key={k} transform={put(p.x, p.y)}>
                <circle r="5" />
              </g>
            );
          })}
        </g>
        <g ref={depot} className={s.depot} transform={put(sx, sy)}>
          <circle r="8" />
          <circle r="3" />
        </g>
        <g ref={pin} className={s.pin} transform={put(ex, ey)}>
          <g key={parcel.id}>
            <path d="M0 0C-4.5-8-15-15.5-15-27A15 15 0 1 1 15-27C15-15.5 4.5-8 0 0Z" />
            <circle cy="-27" r="5.5" />
            <text x="25" y="-13">
              {parcel.to}
            </text>
          </g>
        </g>
        <g
          ref={van}
          className={s.van}
          transform={`${put(here.x, here.y)} rotate(${nose.toFixed(1)})`}
        >
          <Van />
        </g>
      </svg>
      <div className={s.tools}>
        <button type="button" aria-label="Zoom in" onClick={() => api.current?.zoom(1.6)}>
          <Plus aria-hidden="true" />
        </button>
        <button type="button" aria-label="Zoom out" onClick={() => api.current?.zoom(1 / 1.6)}>
          <Minus aria-hidden="true" />
        </button>
        <button type="button" aria-label="Back to the route" onClick={() => api.current?.home()}>
          <LocateFixed aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

/** From above, nose to the right. */
function Van() {
  return (
    <g className={s.body}>
      <rect x="-24" y="-11" width="49" height="25" rx="7" className={s.shade} />
      <path
        d="M-24-7Q-24-12.5-18.5-12.5H12Q24-12.5 25.5-5V5Q24 12.5 12 12.5H-18.5Q-24 12.5-24 7Z"
        className={s.paint}
      />
      <path
        d="M9-9.5Q15.5-9.5 17.5-7Q18.800 0 17.5 7Q15.5 9.5 9 9.5Q10.5 0 9-9.5Z"
        className={s.glass}
      />
      <rect x="-20" y="-9" width="25" height="18" rx="3" className={s.roof} />
      <path d="M-11.5-9V9M-3.5-9V9" className={s.ribs} />
      <path d="M12-12.5L14.5-15.5M12 12.5L14.5 15.5" className={s.mirrors} />
    </g>
  );
}
