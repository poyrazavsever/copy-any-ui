"use client";

import {
  type CSSProperties,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./faq.module.css";

// Copy for a shared pottery kiln.
const items = [
  {
    q: "Can I fire pieces I made at home?",
    a: "Yes, most people do. Bring them bone dry and tell us which clay you used. If you are not sure, bring a small lump of it and we will run a test tile first.",
  },
  {
    q: "What happens if something cracks?",
    a: "We photograph every shelf before and after. If the kiln was at fault, the firing is free and so is the next one. If it was an air bubble, we will show you where it was.",
  },
  {
    q: "How long until I get my work back?",
    a: "Bisque firings go in on Tuesday and come out on Thursday. Glaze firings take a day longer. We send one text when the door is cool enough to open.",
  },
  {
    q: "Which clays and glazes do you take?",
    a: "Any stoneware or porcelain that matures between cone 5 and cone 10. We do not fire earthenware in the big kiln, or glazes that contain lead.",
  },
  {
    q: "Do I have to book a whole shelf?",
    a: "No. You pay by the footprint, from a single espresso cup to the full kiln. Half shelves are the usual size for a weekend of throwing.",
  },
];

/** How far the ember reaches along the row, as a share of its width. */
const REST = 0.5;

function Row({
  item,
  index,
  open,
  onToggle,
}: {
  item: (typeof items)[number];
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLSpanElement>(null);
  const spark = useRef<HTMLSpanElement>(null);
  // reach: trail length. x: the hot spot, in px from the left edge. heat: its strength.
  const sim = useRef({ reach: REST, vr: 0, x: 0, vx: 0, heat: 0, hover: false, px: 0, raf: 0 });
  const openRef = useRef(open);

  const wake = useCallback(() => {
    const m = sim.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = () => {
      const w = row.current?.clientWidth ?? 1;
      const cursor = m.hover && !still;
      return {
        reach: Math.max(openRef.current ? 1.5 : REST, cursor ? m.px / w + 0.3 : 0),
        x: cursor ? m.px : 0,
        heat: cursor ? 1 : 0,
      };
    };
    const paint = () => {
      if (trail.current) trail.current.style.transform = `scaleX(${m.reach.toFixed(4)})`;
      if (spark.current) {
        spark.current.style.transform = `translate3d(${m.x.toFixed(1)}px, 0, 0)`;
        spark.current.style.opacity = m.heat.toFixed(3);
      }
    };
    if (still) {
      Object.assign(m, targets());
      paint();
      return;
    }
    if (m.raf) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      const t = targets();
      m.vr += ((t.reach - m.reach) * 46 - m.vr * 12.5) * dt;
      m.reach += m.vr * dt;
      m.vx += ((t.x - m.x) * 90 - m.vx * 17) * dt;
      m.x += m.vx * dt;
      m.heat += (t.heat - m.heat) * (1 - Math.exp(-dt * (t.heat ? 7 : 4)));
      const rest =
        Math.abs(t.reach - m.reach) < 0.002 &&
        Math.abs(t.x - m.x) < 0.5 &&
        Math.abs(t.heat - m.heat) < 0.004 &&
        Math.abs(m.vx) < 2 &&
        Math.abs(m.vr) < 0.01;
      if (rest) Object.assign(m, t, { vx: 0, vr: 0 });
      paint();
      m.raf = rest ? 0 : requestAnimationFrame(tick);
    };
    m.raf = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    openRef.current = open;
    wake();
  }, [open, wake]);

  useEffect(() => {
    const m = sim.current;
    return () => {
      cancelAnimationFrame(m.raf);
      m.raf = 0;
    };
  }, []);

  function track(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch") return;
    const m = sim.current;
    m.px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    m.hover = true;
    wake();
  }

  return (
    <div
      ref={row}
      className={s.row}
      data-open={open || undefined}
      style={{ "--i": index } as CSSProperties}
      onPointerMove={track}
      onPointerLeave={() => {
        sim.current.hover = false;
        wake();
      }}
    >
      <span className={s.fire} aria-hidden="true">
        <span className={s.trail} ref={trail} />
        <span className={s.source} />
        <span className={s.spark} ref={spark} />
      </span>
      <h3 className={s.question}>
        <button
          type="button"
          id={`faq-q-${index}`}
          aria-expanded={open}
          aria-controls={`faq-a-${index}`}
          onClick={onToggle}
        >
          <span>{item.q}</span>
          <span className={s.plus} aria-hidden="true" />
        </button>
      </h3>
      <section
        id={`faq-a-${index}`}
        aria-labelledby={`faq-q-${index}`}
        className={s.answer}
        inert={!open}
      >
        <div className={s.answerClip}>
          <p>{item.a}</p>
        </div>
      </section>
    </div>
  );
}

export function EmberRows() {
  const [open, setOpen] = useState(1);
  return (
    <div className={s.rows}>
      {items.map((item, i) => (
        <Row
          key={item.q}
          item={item}
          index={i}
          open={open === i}
          onToggle={() => setOpen(open === i ? -1 : i)}
        />
      ))}
    </div>
  );
}
