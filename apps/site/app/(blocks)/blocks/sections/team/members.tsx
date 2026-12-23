"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { outline, radii, type ShapeName } from "./shapes";
import s from "./team.module.css";

type Person = {
  first: string;
  last: string;
  role: string;
  photo: string;
  alt: string;
  rest: ShapeName;
  active: ShapeName;
  /** Degrees the shape turns while it morphs, so the new one lands upright. */
  spin: number;
};

/* AI-generated portraits, no real people; cut out of their white backgrounds. */
const people: Person[] = [
  {
    first: "Ilse",
    last: "Vandorp",
    role: "Founder, brand direction",
    photo: "/sections/team/person-1.webp",
    alt: "Ilse, short hair and a black blazer, arms crossed",
    rest: "clover",
    active: "diamond",
    spin: 180,
  },
  {
    first: "Kwame",
    last: "Oduro",
    role: "Type and lettering",
    photo: "/sections/team/person-2.webp",
    alt: "Kwame, round glasses and a dark sweater, hand on chin",
    rest: "triangle",
    active: "clover",
    spin: 180,
  },
  {
    first: "Matteo",
    last: "Rinaldi",
    role: "Film and motion",
    photo: "/sections/team/person-3.webp",
    alt: "Matteo, long curly hair and a work jacket, laughing",
    rest: "diamond",
    active: "circle",
    spin: 180,
  },
  {
    first: "Anika",
    last: "Perera",
    role: "Code and prototypes",
    photo: "/sections/team/person-4.webp",
    alt: "Anika, hair in a bun, black turtleneck and blazer",
    rest: "circle",
    active: "triangle",
    spin: 120,
  },
];

function Member({ person, index }: { person: Person; index: number }) {
  const path = useRef<SVGPathElement>(null);
  const [on, setOn] = useState(false);
  const mix = useRef({ v: 0, d: 0, raf: 0 });

  // One spring drives the shape, its half turn and its size. It can be reversed at any moment.
  useEffect(() => {
    const m = mix.current;
    const target = on ? 1 : 0;
    const from = radii[person.rest];
    const to = radii[person.active];
    const draw = () => {
      path.current?.setAttribute("d", outline(from, to, m.v));
      path.current?.setAttribute(
        "transform",
        `rotate(${(m.v * person.spin).toFixed(2)}) scale(${(1 + m.v * 0.07).toFixed(4)})`,
      );
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      m.v = target;
      m.d = 0;
      path.current?.setAttribute("d", outline(from, to, target));
      return;
    }
    let last = performance.now();
    const tick = (now: number) => {
      const step = Math.min(0.032, (now - last) / 1000) / 2;
      last = now;
      for (let i = 0; i < 2; i++) {
        m.d += ((target - m.v) * 120 - m.d * 14) * step;
        m.v += m.d * step;
      }
      const done = Math.abs(target - m.v) < 0.0005 && Math.abs(m.d) < 0.005;
      if (done) {
        m.v = target;
        m.d = 0;
      }
      draw();
      m.raf = done ? 0 : requestAnimationFrame(tick);
    };
    if (m.v !== target || m.d) m.raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(m.raf);
  }, [on, person]);

  return (
    <li className={s.member} style={{ "--i": index } as CSSProperties}>
      <a
        href={`#${person.first.toLowerCase()}`}
        className={s.card}
        data-on={on}
        onPointerEnter={(e) => e.pointerType === "mouse" && setOn(true)}
        onPointerLeave={(e) =>
          e.pointerType === "mouse" && setOn(document.activeElement === e.currentTarget)
        }
        onFocus={() => setOn(true)}
        onBlur={() => setOn(false)}
        onClick={(e) => {
          e.preventDefault();
          e.currentTarget.focus();
        }}
      >
        <span className={s.figure}>
          <span className={s.roll}>
            <svg viewBox="-125 -125 250 250" className={s.shape} aria-hidden="true">
              <path ref={path} d={outline(radii[person.rest], radii[person.rest], 0)} />
            </svg>
          </span>
          <span className={s.rise}>
            {/* biome-ignore lint/performance/noImgElement: transparent cut-out over a live shape */}
            <img src={person.photo} alt={person.alt} width={900} height={845} />
          </span>
        </span>
        <span className={s.name}>
          {person.first}
          <br />
          {person.last}
        </span>
        <span className={s.role}>{person.role}</span>
      </a>
    </li>
  );
}

export function Members() {
  const list = useRef<HTMLUListElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        setSeen(true);
        watch.disconnect();
      },
      { threshold: 0.15 },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  return (
    <ul className={s.list} ref={list} data-seen={seen}>
      {people.map((person, i) => (
        <Member key={person.first} person={person} index={i} />
      ))}
    </ul>
  );
}
