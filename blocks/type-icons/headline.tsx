"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import {
  CAP,
  cloth,
  type Glyph,
  HEART,
  lines,
  pull,
  type Spring,
  STEM,
  spring,
  type Toy,
  toys,
} from "./toys";
import s from "./type-icons.module.css";

const HEARTS = 4;
const PILL = toys.pill.width;
/** A pill as short as this is an O again. */
const ROUND = 790;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function Drawing({ toy }: { toy: Toy }) {
  const { width } = toys[toy];
  return (
    <svg viewBox={`0 0 ${width} ${CAP}`} aria-hidden="true" data-art={toy}>
      {toy === "heart" &&
        Array.from({ length: HEARTS }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: four hearts, always the same four
          <g key={i} data-heart style={i ? { transform: "scale(0)" } : undefined}>
            <path d={HEART} />
          </g>
        ))}
      {toy === "star" && (
        <g data-star>
          {[0, 60, 120].map((a) => (
            <rect
              key={a}
              x={358 - STEM / 2 - 6}
              y={-10}
              width={STEM + 12}
              height={CAP + 20}
              rx={STEM / 2 + 6}
              transform={`rotate(${a} 358 350)`}
            />
          ))}
        </g>
      )}
      {toy === "pill" && (
        <rect
          data-pill
          x={40 + STEM / 2}
          y={STEM / 2 - 10}
          width={width - 80 - STEM}
          height={CAP + 20 - STEM}
          rx={(CAP + 20 - STEM) / 2}
          fill="none"
          stroke="currentColor"
          strokeWidth={STEM}
        />
      )}
      {toy === "flag" && (
        <>
          <rect x={10} y={0} width={STEM} height={CAP} />
          <path data-cloth d={cloth(0.6, 0)} />
        </>
      )}
    </svg>
  );
}

export function Headline() {
  const root = useRef<HTMLDivElement>(null);
  const [hearts, setHearts] = useState(1);
  const act = useRef<(toy: Toy) => void>(() => {});
  const grip = useRef({ on: false, moved: false, x: 0, from: 0 });
  const stretch = useRef<(by: number | null) => void>(() => {});

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const quiet = calm();
    const find = <T extends Element>(q: string) => el.querySelector(q) as T;
    const all = <T extends Element>(q: string) => [...el.querySelectorAll<T & Element>(q)] as T[];
    const heartArt = all<SVGGElement>("[data-heart]");
    const starArt = find<SVGGElement>("[data-star]");
    const pillArt = find<SVGRectElement>("[data-pill]");
    const clothArt = find<SVGPathElement>("[data-cloth]");

    /** How much wider than drawn each toy is right now. */
    const grow: Record<Toy, Spring> = {
      heart: spring(0),
      star: spring(0),
      pill: spring(0),
      flag: spring(0),
    };
    const rows = lines.map((line, r) =>
      line.map((g, i) => {
        const node = find<HTMLElement>(`[data-g="${r}-${i}"]`);
        const before = line
          .slice(0, i)
          .flatMap((b, k) => (b.toy ? [{ toy: b.toy, gap: i - k }] : []));
        return { node, before, toy: g.toy, at: spring(0) };
      }),
    );
    const pop = heartArt.map((_, i) => spring(i ? 0 : 1));
    const slot = heartArt.map(() => spring(0));
    const size = spring(1);
    let turn = 0;
    let spin = 0;
    let gust = 0;
    let wind = 0.6;
    let beat = 0;
    let count = 1;
    let stage = 0;
    let em = 1;
    /** How far the pill can grow, and where it rests: shorter when the page is narrow. */
    let most = 0;
    let rest = 0;
    let frame = 0;
    let last = 0;
    let seen = true;
    let back = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const measure = () => {
      em = Number.parseFloat(getComputedStyle(el).fontSize) / 1000;
      const row = rows[4];
      const end = row[row.length - 1].node;
      most = Math.min(2400, (el.clientWidth - end.offsetLeft - end.offsetWidth) / em - 40);
      const next = Math.min(0, most);
      if (stage === 0 && grow.pill.to === rest) {
        grow.pill.to = next;
        if (quiet) grow.pill.at = next;
      }
      rest = next;
      land();
    };

    const show = () => {
      // Lub, dub, rest.
      const p = beat % 1;
      const thump =
        quiet || !frame
          ? 0
          : Math.exp(-(((p - 0.1) / 0.055) ** 2)) + 0.6 * Math.exp(-(((p - 0.3) / 0.07) ** 2));
      heartArt.forEach((h, i) => {
        const k = Math.max(0, pop[i].at) * (1 + thump * 0.075);
        h.style.transform = `translate(${slot[i].at.toFixed(1)}px, 0px) scale(${k.toFixed(4)})`;
      });
      starArt.style.transform = `translate(${(grow.star.at / 2).toFixed(1)}px, 0px) rotate(${turn.toFixed(4)}rad) scale(${Math.max(0.05, size.at).toFixed(4)})`;
      // Pulled long, the pill gets a touch thinner across.
      const thin = clamp(grow.pill.v * 0.006, -26, 26) + clamp(grow.pill.at * 0.012, 0, 22);
      const high = CAP + 20 - STEM - thin * 2;
      pillArt.setAttribute(
        "width",
        Math.max(high * 0.9, PILL + grow.pill.at - 80 - STEM).toFixed(1),
      );
      pillArt.setAttribute("height", high.toFixed(1));
      pillArt.setAttribute("y", (STEM / 2 - 10 + thin).toFixed(1));
      pillArt.setAttribute("rx", (high / 2).toFixed(1));
      clothArt.setAttribute("d", cloth(wind, clamp(gust, 0, 1.15)));
      for (const row of rows)
        for (const g of row) {
          if (g.toy && g.toy !== "star")
            g.node.style.setProperty("--grow", (grow[g.toy].at / 1000).toFixed(3));
          g.node.style.transform = g.at.at
            ? `translate3d(${(g.at.at * em).toFixed(2)}px,0,0)`
            : "none";
        }
    };

    const step = (now: number) => {
      const whole = Math.min(0.04, (now - last) / 1000 || 0.016);
      last = now;
      const dt = whole / 3;
      for (let n = 0; n < 3; n++) {
        pull(grow.heart, 210, 17, dt);
        pull(grow.star, 170, 17, dt);
        pull(grow.pill, grip.current.on ? 900 : 150, grip.current.on ? 52 : 10.5, dt);
        pull(grow.flag, 90, 12, dt);
        pull(size, 190, 13, dt);
        for (const k of pop) pull(k, 260, 15, dt);
        for (const k of slot) pull(k, 210, 17, dt);
        spin *= Math.exp(-dt * 1.35);
        // Once it is slow, the star falls into the nearest of its six rests.
        const still = Math.round(turn / (Math.PI / 3)) * (Math.PI / 3);
        if (Math.abs(spin) < 2.4) spin += ((still - turn) * 46 - spin * 5) * dt;
        turn += spin * dt;
        gust += ((back > now ? 1 : 0) - gust) * dt * (back > now ? 5 : 1.7);
        grow.flag.to = gust * 190;
        for (const row of rows)
          for (const g of row) {
            if (!g.before.length) continue;
            // Every letter follows the one before it a moment later.
            const gap = g.before[g.before.length - 1].gap;
            g.at.to = g.before.reduce((sum, b) => sum + grow[b.toy].at, 0);
            pull(g.at, 1300 / (1 + gap * 0.3), 58 / (1 + gap * 0.14), dt);
          }
      }
      beat += whole * (count > 1 ? 0.95 : 0.62);
      wind += whole * (2.1 + gust * 10);
      show();
      frame = seen ? requestAnimationFrame(step) : 0;
    };
    const start = () => {
      if (frame || quiet || !seen) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    /** With less motion everything goes straight to where it would end. */
    const land = () => {
      if (!quiet) return;
      for (const k of [...Object.values(grow), size, ...pop, ...slot]) k.at = k.to;
      for (const row of rows)
        for (const g of row) g.at.at = g.before.reduce((sum, b) => sum + grow[b.toy].at, 0);
      show();
    };

    const deal = (n: number) => {
      count = n;
      setHearts(n);
      pop.forEach((k, i) => {
        k.to = i < n ? 1 : 0;
        slot[i].to = i < n ? i * 770 : (n - 1) * 770;
      });
      grow.heart.to = (n - 1) * 770;
      beat = 0;
    };

    act.current = (toy) => {
      if (toy === "heart") deal(count === HEARTS ? 1 : count + 1);
      if (toy === "star") {
        const small = size.to === 1;
        size.to = small ? 0.3 : 1;
        grow.star.to = small ? -430 : 0;
        spin += small ? 26 : 16;
        clearTimeout(timers[0]);
        if (small && !quiet)
          timers[0] = setTimeout(() => {
            size.to = 1;
            grow.star.to = 0;
            spin += 10;
          }, 1300);
      }
      if (toy === "pill") {
        measure();
        // As drawn, as long as the page allows, and round.
        const sizes = [rest, most, ROUND - PILL];
        stage = (stage + 1) % 3;
        if (stage === 1 && most - rest < 200) stage = 2;
        grow.pill.to = sizes[stage];
      }
      if (toy === "flag") {
        back = performance.now() + 1100;
        if (quiet) {
          gust = gust ? 0 : 0.7;
          grow.flag.to = gust * 190;
        }
      }
      land();
      start();
    };

    stretch.current = (by) => {
      if (by === null) {
        stage = 0;
        grow.pill.to = rest;
      } else {
        const want = grip.current.from + by / em;
        // It gives easily up to the edge of the page, then hardly at all.
        const free = clamp(want, ROUND - PILL, most);
        grow.pill.to = free + (want - free) * 0.08;
      }
      land();
      start();
    };

    const rub = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse" || quiet) return;
      const toy = (e.target as Element).closest("[data-toy]")?.getAttribute("data-toy");
      if (toy === "star") {
        const b = starArt.getBoundingClientRect();
        const dx = e.clientX - b.left - b.width / 2;
        const dy = e.clientY - b.top - b.height / 2;
        const push = (dx * e.movementY - dy * e.movementX) / Math.max(400, dx * dx + dy * dy);
        spin = clamp(spin + push * 7, -30, 30);
      }
      if (toy === "flag") back = Math.max(back, performance.now() + 260);
    };
    el.addEventListener("pointermove", rub);

    el.dataset.ready = "";
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts.ready.then(measure);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      start();
    });
    io.observe(el);

    if (!quiet) {
      // The lines arrive closed up, and the toys push their way in one after another.
      const shut: [Toy, number][] = [
        ["heart", -toys.heart.width + 20],
        ["star", -toys.star.width + 20],
        ["pill", ROUND - PILL],
        ["flag", 0],
      ];
      for (const [toy, by] of shut) {
        grow[toy].at = by;
        grow[toy].to = by;
      }
      pop[0].at = 0;
      pop[0].to = 0;
      size.at = 0.05;
      size.to = 0.05;
      for (const row of rows)
        for (const g of row) g.at.at = g.before.reduce((sum, b) => sum + grow[b.toy].at, 0);
      show();
      timers.push(
        setTimeout(() => {}, 0),
        setTimeout(() => {
          pop[0].to = 1;
          grow.heart.to = 0;
        }, 250),
        setTimeout(() => {
          size.to = 1;
          grow.star.to = 0;
          spin = 16;
        }, 480),
        setTimeout(() => {
          measure();
          grow.pill.to = rest;
        }, 720),
        setTimeout(() => {
          back = performance.now() + 700;
        }, 980),
      );
      start();
    }

    return () => {
      timers.forEach(clearTimeout);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", rub);
      cancelAnimationFrame(frame);
      frame = 0;
      seen = false;
    };
  }, []);

  const press = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button) return;
    const art = e.currentTarget.querySelector("[data-pill]");
    const em = e.currentTarget.offsetWidth / PILL;
    const wide = Number(art?.getAttribute("width")) + 80 + STEM - PILL;
    grip.current = { on: false, moved: false, x: e.clientX, from: em ? wide : 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drag = (e: PointerEvent<HTMLButtonElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const k = grip.current;
    const by = e.clientX - k.x;
    if (Math.abs(by) > 5) {
      k.on = true;
      k.moved = true;
    }
    if (k.on) stretch.current(by);
  };
  const letGo = () => {
    if (!grip.current.on) return;
    grip.current.on = false;
    stretch.current(null);
  };

  const glyph = (g: Glyph, r: number, i: number) => {
    const id = `${r}-${i}`;
    if (!g.toy)
      return (
        <span
          key={g.id}
          data-g={id}
          aria-hidden="true"
          style={g.tight ? { marginLeft: `${g.tight}em` } : undefined}
        >
          {g.letter === " " ? "\u00a0" : g.letter}
        </span>
      );
    const toy = g.toy;
    return (
      <button
        key={g.id}
        type="button"
        data-g={id}
        data-toy={toy}
        className={s.toy}
        aria-label={toys[toy].label}
        style={{ width: `${toys[toy].width / 1000}em` }}
        onClick={() => {
          if (toy === "pill" && grip.current.moved) {
            grip.current.moved = false;
            return;
          }
          act.current(toy);
        }}
        {...(toy === "pill" && {
          onPointerDown: press,
          onPointerMove: drag,
          onPointerUp: letGo,
          onPointerCancel: letGo,
        })}
      >
        <Drawing toy={toy} />
      </button>
    );
  };

  return (
    <div ref={root} className={s.lines}>
      {lines.map((line, r) => (
        <div key={line[0].id} className={s.line}>
          {line.map((g, i) => glyph(g, r, i))}
        </div>
      ))}
      <span className={s.srOnly} aria-live="polite">
        {hearts > 1 ? `${hearts} hearts` : ""}
      </span>
    </div>
  );
}
