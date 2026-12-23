"use client";

import { type MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import s from "./work-index.module.css";

export interface Project {
  name: string;
  kind: string;
  photo: string;
  alt: string;
}

const EASE = "cubic-bezier(0.65, 0, 0.15, 1)";
const WIPE = 620;

export function WorkIndex({
  projects,
  start,
  className,
}: {
  projects: Project[];
  start: number;
  className: string;
}) {
  const [active, setActive] = useState(start);
  const current = useRef(start);
  const root = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const top = useRef(1);
  /** Where the photo wants to be when there is no cursor to follow: level with the active name. */
  const settleOn = useRef<(i: number) => void>(() => {});

  const select = useCallback((i: number) => {
    const from = current.current;
    if (i === from) return;
    current.current = i;
    setActive(i);
    const next = layers.current[i];
    const prev = layers.current[from];
    if (!next || !prev) return;
    top.current += 1;
    next.style.zIndex = String(top.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Going down the list the new photo comes up from below, going up it drops in from above.
    const down = i > from;
    const timing = { duration: WIPE, easing: EASE };
    next.getAnimations({ subtree: true }).forEach((a) => {
      a.cancel();
    });
    next.animate(
      [{ clipPath: down ? "inset(100% 0 0 0)" : "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }],
      timing,
    );
    next.firstElementChild?.animate(
      [{ transform: `translateY(${down ? 45 : -45}%) scale(1.25)` }, { transform: "none" }],
      timing,
    );
    prev.firstElementChild?.animate(
      [{ transform: "none" }, { transform: `translateY(${down ? -22 : 22}%) scale(1.06)` }],
      timing,
    );
  }, []);

  useEffect(() => {
    const section = root.current;
    const photo = card.current;
    if (!section || !photo) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const names = [...section.querySelectorAll<HTMLElement>("[data-name]")];
    let raf = 0;
    let last = 0;
    let visible = true;
    const at = { x: 0, y: 0, r: 0 };
    const to = { x: 0, y: 0 };

    const bound = (y: number) => {
      const room = section.offsetHeight / 2 - photo.offsetHeight / 2 - 24;
      return Math.min(room, Math.max(-room, y));
    };
    const paint = () => {
      photo.style.transform = `translate3d(${at.x.toFixed(2)}px,${at.y.toFixed(2)}px,0) rotate(${at.r.toFixed(3)}deg)`;
    };
    const tick = (now: number) => {
      const dt = Math.min(48, now - last || 16);
      last = now;
      const k = 1 - Math.exp(-dt / 170);
      const dx = (to.x - at.x) * k;
      const dy = (to.y - at.y) * k;
      at.x += dx;
      at.y += dy;
      // It leans a little into fast moves, like something carried.
      const lean = Math.max(-5, Math.min(5, ((dx - dy * 0.6) / dt) * 5));
      at.r += (lean - at.r) * (1 - Math.exp(-dt / 120));
      const done =
        Math.abs(to.x - at.x) < 0.1 && Math.abs(to.y - at.y) < 0.1 && Math.abs(at.r) < 0.02;
      if (done) Object.assign(at, to, { r: 0 });
      paint();
      raf = done || !visible ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (still.matches) {
        Object.assign(at, to, { r: 0 });
        paint();
      } else if (!raf && visible) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const level = (i: number) => {
      const r = names[i].getBoundingClientRect();
      const b = section.getBoundingClientRect();
      return bound(r.top + r.height / 2 - b.top - b.height / 2);
    };
    settleOn.current = (i) => {
      to.x = 0;
      to.y = level(i);
      wake();
    };
    const place = () => {
      to.x = 0;
      to.y = level(current.current);
      Object.assign(at, to, { r: 0 });
      paint();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still.matches) return;
      const b = section.getBoundingClientRect();
      const x = e.clientX - b.left - b.width / 2;
      // Sideways it only drifts, and stops short of the name being read.
      const name = names[current.current].getBoundingClientRect().left - b.left;
      const room = name - photo.offsetLeft - photo.offsetWidth - 12;
      to.x = Math.min(Math.max(-b.width * 0.01, x * 0.42 + b.width * 0.04), room);
      to.y = bound(e.clientY - b.top - b.height / 2);
      wake();
    };
    const leave = () => settleOn.current(current.current);

    place();
    document.fonts.ready.then(place);
    addEventListener("resize", place);
    section.addEventListener("pointermove", move);
    section.addEventListener("pointerleave", leave);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    });
    io.observe(section);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("resize", place);
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", leave);
    };
  }, []);

  const onClick = (e: MouseEvent, i: number) => {
    // On touch the first tap opens the photo, the second one follows the link.
    if (i !== current.current) {
      e.preventDefault();
      select(i);
    }
  };

  return (
    <section ref={root} className={className}>
      <h2 className={s.heading}>Selected work</h2>

      <div className={s.stage} aria-hidden="true">
        <div ref={card} className={s.card}>
          {projects.map((p, i) => (
            <div
              key={p.name}
              ref={(el) => {
                layers.current[i] = el;
              }}
              className={s.layer}
              style={i === start ? { zIndex: 1 } : undefined}
            >
              {/* biome-ignore lint/performance/noImgElement: remote photo animated by hand */}
              <img src={p.photo} alt="" />
            </div>
          ))}
        </div>
      </div>

      <ul className={s.names}>
        {projects.map((p, i) => (
          <li key={p.name} data-active={i === active || undefined}>
            <a
              href={`#${p.name.toLowerCase().replace(/[^a-z]+/g, "-")}`}
              data-name
              onPointerEnter={(e) => e.pointerType === "mouse" && select(i)}
              onFocus={(e) => {
                if (!e.currentTarget.matches(":focus-visible")) return;
                select(i);
                settleOn.current(i);
              }}
              onClick={(e) => onClick(e, i)}
            >
              {p.name}
              <span className={s.kind}>{p.kind}</span>
            </a>
            <div className={s.inline}>
              <div>
                {/* biome-ignore lint/performance/noImgElement: remote photo, only shown on small screens */}
                <img src={p.photo} alt={p.alt} loading="lazy" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
