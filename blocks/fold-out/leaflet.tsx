"use client";

import { ChevronsLeftRight, Map as MapIcon } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import s from "./fold-out.module.css";
import { flat, hold, nearest, pose, STOPS, shade, type View, walk } from "./paper";
import { H, Prints, SHEET, W } from "./prints";
import { days, places } from "./programme";

const STRIPS = 5;
const DEPTH = 2100;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const first = flat(pose(4, { side: "front", day: null }, 1440, 900));

function Cover() {
  return (
    <>
      <h1 className={s.title}>
        <span>Low</span> <span>Tide</span>
      </h1>
      <p className={s.lead}>
        Five days of music and dance on the sea floor, while the water is out.
      </p>
      <p className={s.where}>
        Marrow Sands
        <br />
        16 to 20 June 2027
      </p>
    </>
  );
}

function DayPage({ index }: { index: number }) {
  const d = days[index];
  const [h, m] = d.low.split(":").map(Number);
  return (
    <>
      <h2 className={s.day}>
        <span>{d.date}</span> {d.name}
      </h2>
      <ol className={s.events}>
        {d.events.map((e) => (
          <li key={e.time}>
            <time dateTime={`2027-06-${d.date}T${e.time}`}>{e.time}</time>
            <strong>{e.title}</strong>
            <span>{e.place}</span>
          </li>
        ))}
      </ol>
      <p className={s.low} style={{ left: ((h + m / 60) / 24) * W }}>
        Low {d.low}
      </p>
    </>
  );
}

function MapPage({ slice }: { slice: number }) {
  const p = places[slice];
  return (
    <>
      <svg className={s.map} viewBox={`${slice * W} 0 ${W} ${H}`} aria-hidden="true">
        <use href="#fold-map" width={SHEET} height={H} />
      </svg>
      {slice === 0 && <p className={s.shore}>Marrow village, bus 14, boots to borrow</p>}
      {slice === 5 && <p className={s.shore}>Dunes. Please keep off, terns are nesting</p>}
      <p className={s.place} style={{ left: p.x - slice * W, top: p.y + 26 }}>
        <strong>{p.name}</strong>
        <span>{p.days.join(" ")}</span>
      </p>
    </>
  );
}

/** Panels nest, so each one is carried along by the fold before it. */
function Panel({ index }: { index: number }): ReactNode {
  return (
    <div
      className={s.panel}
      data-panel={index}
      style={{ transform: `translateX(${index ? W : 0}px) rotateY(${first[index]}deg)` }}
    >
      <div className={s.sheet} data-real>
        <div className={s.face} data-face="front">
          <svg
            className={s.sea}
            viewBox={`${index * W} 0 ${W} 200`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <use href="#fold-tide" width={SHEET} height="200" />
          </svg>
          {index ? <DayPage index={index - 1} /> : <Cover />}
          <i className={s.shade} aria-hidden="true" />
        </div>
        <div className={`${s.face} ${s.back}`} data-face="back">
          <MapPage slice={5 - index} />
          <i className={s.shade} aria-hidden="true" />
        </div>
      </div>
      <div className={s.bent} data-bent aria-hidden="true" inert />
      {index < 5 && <Panel index={index + 1} />}
    </div>
  );
}

export function Leaflet() {
  const [view, setView] = useState<View>({ side: "front", day: null });
  const [open, setOpen] = useState(4);
  const box = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const corner = useRef<HTMLButtonElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const goal = useRef({ open: 4, view: { side: "front", day: null } as View });
  const now = useRef({ open: 4, speed: 0 });
  const wake = useRef(() => {});
  const grab = useRef<{ x: number; from: number; at: number; v: number; moved: boolean } | null>(
    null,
  );

  const go = useCallback((next: { open?: number; view?: View }) => {
    if (next.open !== undefined) {
      goal.current.open = clamp(next.open, 0, 5);
      setOpen(Math.round(goal.current.open));
    }
    if (next.view) {
      goal.current.view = next.view;
      setView(next.view);
    }
    wake.current();
  }, []);

  useEffect(() => {
    const el = box.current;
    const paper = sheet.current;
    if (!el || !paper) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const panels = [...paper.querySelectorAll<HTMLElement>("[data-panel]")];
    const parts = panels.map((p) => {
      const real = p.querySelector<HTMLElement>(":scope > [data-real]");
      const bent = p.querySelector<HTMLElement>(":scope > [data-bent]");
      return { p, real, bent, tones: [...(real?.querySelectorAll<HTMLElement>("i") ?? [])] };
    });

    // While a panel swings it is shown as a few narrow strips, which can curve. At rest the real page
    // takes over again, with its text to select.
    const strips = parts.map(({ real, bent }) => {
      if (!real || !bent) return [];
      bent.replaceChildren();
      return Array.from({ length: STRIPS }, (_, i) => {
        const strip = document.createElement("div");
        strip.className = s.strip;
        for (const face of real.children) {
          const window_ = document.createElement("div");
          const side = (face as HTMLElement).dataset.face;
          window_.className = `${s.cut} ${side === "back" ? s.back : ""}`;
          const copy = face.cloneNode(true) as HTMLElement;
          copy.classList.remove(s.back);
          for (const e of copy.querySelectorAll("h1,h2")) e.setAttribute("role", "presentation");
          const at = side === "back" ? STRIPS - 1 - i : i;
          copy.style.transform = `translateX(${(-at * W) / STRIPS}px)`;
          window_.append(copy);
          strip.append(window_);
        }
        bent.append(strip);
        return { strip, tones: [...strip.querySelectorAll<HTMLElement>("i")] };
      });
    });

    let size = { width: el.clientWidth, height: el.clientHeight };
    const begin = size.width < 700 ? 0 : size.width < 1100 ? 2 : 4;
    const start = calm.matches ? begin : 0;
    now.current.open = start;
    goal.current.open = begin;
    setOpen(begin);
    let v = flat(pose(start, goal.current.view, size.width, size.height));
    let vel = v.map(() => 0);
    let frame = 0;
    let before = 0;
    let seen = true;

    const paint = () => {
      paper.style.transform = hold(v);
      const { edges, faces } = walk(v.slice(0, 6));
      const flipped = v[6];
      parts.forEach(({ p, real, bent, tones }, i) => {
        // Air pushes back on a page that swings: the faster it goes, the more it bows.
        const bow = clamp(vel[i] * -0.075, -34, 34);
        const curved = Math.abs(bow) > 0.8;
        const before_ = i ? clamp(vel[i - 1] * -0.075, -34, 34) : 0;
        const chord = (b: number) => {
          const a = (b * Math.PI) / 360;
          return Math.abs(a) < 0.01 ? W : (W * Math.sin(a)) / a;
        };
        p.style.transform = `translateX(${i ? chord(before_) : 0}px) rotateY(${v[i]}deg)`;
        if (real) real.style.visibility = curved ? "hidden" : "visible";
        if (bent) bent.style.display = curved ? "block" : "none";
        const a = faces[i] + flipped;
        if (tones[0]) tones[0].style.opacity = String(shade(a));
        if (tones[1]) tones[1].style.opacity = String(shade(a + 180));
        if (!curved) return;
        let x = 0;
        let z = 0;
        const step = W / STRIPS;
        strips[i].forEach(({ strip, tones: pair }, k) => {
          const t = -bow / 2 + ((k + 0.5) * bow) / STRIPS;
          strip.style.transform = `translate3d(${x}px, 0, ${z}px) rotateY(${t}deg)`;
          x += Math.cos((t * Math.PI) / 180) * step;
          z -= Math.sin((t * Math.PI) / 180) * step;
          if (pair[0]) pair[0].style.opacity = String(shade(a + t));
          if (pair[1]) pair[1].style.opacity = String(shade(a + t + 180));
        });
      });

      // The grip sits on the outer corner; the shadow is as long as the sheet.
      const m = new DOMMatrix(hold(v));
      const spot = (x: number, y: number, z: number) => {
        const q = m.transformPoint(new DOMPoint(x, y, z));
        const k = DEPTH / (DEPTH - q.z);
        return { x: size.width / 2 + q.x * k, y: size.height / 2 + q.y * k };
      };
      const reading = goal.current.view.day;
      const far =
        reading !== null
          ? edges[reading + 1]
          : edges.reduce((best, e) => (e.x > best.x ? e : best), edges[0]);
      const c = spot(far.x, H, far.z);
      if (corner.current)
        corner.current.style.transform = `translate(${clamp(c.x, 30, size.width - 30)}px, ${c.y}px)`;
      const xs = edges.map((e) => spot(e.x, H, e.z).x);
      const left = Math.min(...xs);
      const long = Math.max(...xs) - left;
      if (shadow.current)
        shadow.current.style.transform = `translate(${left + long / 2}px, ${size.height / 2 + (H / 2) * v[9] + 34}px) scale(${long / 1000}, ${v[9]})`;
    };

    const tick = (time: number) => {
      const dt = clamp((time - before) / 1000, 0.004, 0.034);
      before = time;
      const n = now.current;
      const g = goal.current;
      const far = g.open - n.open;
      if (calm.matches) n.open = g.open;
      else if (grab.current) n.open += far * (1 - Math.exp(-dt * 26));
      else {
        // One fold after the other, never all at once.
        n.speed += (far * 34 - n.speed * 9.5) * dt;
        n.speed = clamp(n.speed, -4.2, 4.2);
        n.open = clamp(n.open + n.speed * dt, -0.05, 5.05);
      }
      const aim = flat(pose(n.open, g.view, size.width, size.height));
      let busy = Math.abs(far) > 0.002 || Math.abs(n.speed) > 0.01 || grab.current !== null;
      if (calm.matches) {
        v = aim;
        vel = v.map(() => 0);
        busy = false;
      } else
        for (let i = 0; i < v.length; i++) {
          const [k, d] = i < 6 ? [150, 16] : [70, 15];
          for (let r = 0; r < 2; r++) {
            vel[i] += ((aim[i] - v[i]) * k - vel[i] * d) * (dt / 2);
            v[i] += vel[i] * (dt / 2);
          }
          const small = i === 9 ? 0.0004 : 0.03;
          if (Math.abs(aim[i] - v[i]) > small || Math.abs(vel[i]) > small * 4) busy = true;
        }
      if (!busy) {
        v = aim;
        vel = v.map(() => 0);
      }
      paint();
      frame = busy && seen && !document.hidden ? requestAnimationFrame(tick) : 0;
    };
    const run = () => {
      if (frame || !seen || document.hidden) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };
    wake.current = run;
    paint();
    const timer = setTimeout(run, 250);

    const watch = new ResizeObserver(() => {
      size = { width: el.clientWidth, height: el.clientHeight };
      run();
    });
    watch.observe(el);
    const sight = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (frame === 0 && seen && before) run();
    });
    sight.observe(el);
    document.addEventListener("visibilitychange", run);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      watch.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", run);
      wake.current = () => {};
    };
  }, []);

  useEffect(() => {
    const leave = (e: KeyboardEvent) => {
      if (e.key === "Escape" && goal.current.view.day !== null)
        go({ open: nearest(goal.current.open), view: { side: "front", day: null } });
    };
    addEventListener("keydown", leave);
    return () => removeEventListener("keydown", leave);
  }, [go]);

  const reading = view.day !== null;
  const read = (day: number) =>
    go({ open: Math.max(day, goal.current.open), view: { side: "front", day } });

  const pull = {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button) return;
      const onCorner = e.currentTarget === corner.current;
      if (reading && !onCorner) return;
      grab.current = {
        x: e.clientX,
        from: reading ? (view.day ?? 0) : now.current.open,
        at: e.timeStamp,
        v: 0,
        moved: false,
      };
      if (onCorner) e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: React.PointerEvent) => {
      const g = grab.current;
      if (!g || !box.current) return;
      const by = e.clientX - g.x;
      if (!g.moved) {
        if (Math.abs(by) < 6) return;
        g.moved = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        if (reading) {
          now.current.open = g.from;
          go({ view: { side: "front", day: null } });
        }
      }
      const next = g.from + by / clamp(box.current.clientWidth * 0.16, 130, 260);
      const gap = Math.max(e.timeStamp - g.at, 4) / 1000;
      g.v = g.v * 0.6 + ((next - goal.current.open) / gap) * 0.4;
      g.at = e.timeStamp;
      go({ open: next });
    },
    onPointerUp: (e: React.PointerEvent) => {
      const g = grab.current;
      grab.current = null;
      if (!g) return;
      if (g.moved) {
        // Let go in full swing and it carries on, then comes to rest on a crease.
        const push = e.timeStamp - g.at > 90 ? 0 : g.v;
        now.current.speed = clamp(push, -4, 4);
        go({ open: nearest(goal.current.open + push * 0.25) });
        return;
      }
      if (e.currentTarget === corner.current) {
        go({
          open: STOPS.find((stop) => stop > goal.current.open + 0.1) ?? 0,
          view: { side: "front", day: null },
        });
        return;
      }
      const hit = (e.target as Element).closest<HTMLElement>("[data-panel]");
      const index = Number(hit?.dataset.panel ?? 0);
      if (view.side === "front" && index > 0) read(index);
    },
    onPointerCancel: () => {
      grab.current = null;
      go({ open: nearest(goal.current.open) });
    },
  };

  const said = view.side === "map" ? "Back of the sheet, with the map" : `${open} of 5 days open`;

  return (
    <>
      <Prints className={s.prints} />
      <div
        ref={box}
        className={s.table}
        data-side={view.side}
        data-reading={reading || undefined}
        {...pull}
      >
        <div ref={shadow} className={s.shadow} aria-hidden="true" />
        <div className={s.space} style={{ perspective: DEPTH }}>
          <div ref={sheet} className={s.paper} style={{ transform: hold(first) }}>
            <Panel index={0} />
          </div>
        </div>
      </div>
      <button
        ref={corner}
        type="button"
        className={s.corner}
        role="slider"
        aria-label="Open the programme"
        aria-valuemin={0}
        aria-valuemax={5}
        aria-valuenow={open}
        aria-valuetext={said}
        hidden={view.side === "map"}
        {...pull}
        onKeyDown={(e) => {
          const at = STOPS.indexOf(nearest(goal.current.open));
          const more = STOPS[Math.min(at + 1, STOPS.length - 1)];
          const less = STOPS[Math.max(at - 1, 0)];
          const next = {
            ArrowRight: more,
            ArrowUp: more,
            ArrowLeft: less,
            ArrowDown: less,
            Home: 0,
            End: 5,
          }[e.key];
          if (next === undefined) return;
          e.preventDefault();
          go({ open: next, view: { side: "front", day: null } });
        }}
      >
        <ChevronsLeftRight aria-hidden="true" />
      </button>

      <nav className={s.bar} aria-label="Programme">
        {days.map((d, i) => (
          <button
            key={d.short}
            type="button"
            aria-pressed={view.day === i + 1}
            aria-label={`${d.name} ${d.date} June`}
            onClick={() =>
              view.day === i + 1
                ? go({ open: nearest(goal.current.open), view: { side: "front", day: null } })
                : read(i + 1)
            }
          >
            {d.short}
            <b>{d.date}</b>
          </button>
        ))}
        <button
          type="button"
          className={s.flip}
          aria-pressed={view.side === "map"}
          onClick={() => go({ view: { side: view.side === "map" ? "front" : "map", day: null } })}
        >
          <MapIcon aria-hidden="true" />
          Map
        </button>
      </nav>
    </>
  );
}
