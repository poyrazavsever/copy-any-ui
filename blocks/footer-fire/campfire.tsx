"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Badger, Log, Mouth, Paw, Stick } from "./badger";
import { type Air, fire, GROUND, tongues, WIDTH } from "./flames";
import s from "./footer-fire.module.css";

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
};

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const start = fire(0);
const EYES = GROUND - 98;
const NOSE = 720;
/** Where a log lands: at the foot of the tall flame on the right. */
const HEARTH = { x: 1120, y: GROUND - 30 };
const POOL = Array.from({ length: 48 }, (_, i) => i);
const BITS = [
  "M0 -9Q7 0 0 9Q-7 0 0 -9Z",
  "M0 -6L5 0L0 6L-5 0Z",
  "M-3 8Q-9 -2 4 -10Q1 -2 5 2Q4 9 -3 8Z",
];

export function Campfire() {
  const [sent, setSent] = useState(0);
  const scene = useRef<HTMLDivElement>(null);
  const art = useRef<SVGSVGElement>(null);
  const flames = useRef<SVGGElement>(null);
  const sparks = useRef<SVGGElement>(null);
  const badger = useRef<SVGGElement>(null);
  const stick = useRef<SVGGElement>(null);
  const log = useRef<SVGGElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const feed = useRef(() => {});

  useEffect(() => {
    const box = scene.current;
    const svg = art.current;
    const paths = [...(flames.current?.children ?? [])];
    const bits = [...(sparks.current?.children ?? [])] as SVGPathElement[];
    const it = badger.current;
    const rod = stick.current;
    const wood = log.current;
    if (!box || !svg || !it || !rod || !wood) return;
    const part = (name: string) => [...svg.querySelectorAll<SVGGElement>(`[data-part="${name}"]`)];
    const [head] = part("head");
    const [mouth] = part("mouth");
    const [sweet] = part("sweet");
    const ears = part("ear");
    const eyes = part("eye");
    const pupils = part("pupil");
    const glads = part("glad");
    const paws = part("paw");
    const still = calm();

    const air: Air[] = tongues.map(() => ({ push: 0, heat: 0 }));
    const speed = tongues.map(() => 0);
    const alive: (Spark | null)[] = bits.map(() => null);
    let at = { x: NOSE + 420, y: 180 };
    let last: { x: number; y: number; t: number } | null = null;
    let frame = 0;
    let then = 0;
    let seen = true;
    let due = 0;
    let flying = -1;
    let from = { x: NOSE, y: 700 };
    let joy = 0;
    let scare = 0;
    let blink = 2.4;
    const now = { x: 0, y: 0, vy: 0, px: 0, py: 0, open: 1, glad: 0, tilt: 0, vt: 0, ear: 0 };

    const place = (cx: number, cy: number) => {
      const m = svg.getScreenCTM();
      return m ? { x: (cx - m.e) / m.a, y: (cy - m.f) / m.d } : at;
    };

    const spark = (x: number, y: number, fast: number) => {
      const i = alive.indexOf(null);
      if (i < 0) return;
      alive[i] = {
        x,
        y,
        vx: (Math.random() - 0.5) * 90 * fast,
        vy: -(70 + Math.random() * 110) * fast,
        age: 0,
        life: 1.3 + Math.random() * 1.5,
        size: 0.55 + Math.random() * 0.85,
      };
    };
    const tip = (i: number) => {
      const t = tongues[i];
      const a = air[i];
      return {
        x: t.x + t.w * 0.45 + a.push * 70,
        y: GROUND - t.lift - t.h * (0.75 + a.heat * 0.3),
      };
    };

    const land = () => {
      flying = -1;
      wood.setAttribute("opacity", "0");
      joy = 3.4;
      tongues.forEach((t, i) => {
        const near = Math.exp(-(((t.x + t.w / 2 - HEARTH.x) / 420) ** 2));
        air[i].heat = Math.max(air[i].heat, 0.55 + near * 0.6);
        speed[i] += (Math.random() - 0.5) * 5;
      });
      for (let i = 0; i < 26; i++)
        spark(HEARTH.x + (Math.random() - 0.5) * 220, HEARTH.y - Math.random() * 90, 2.1);
    };

    const draw = (t: number) => {
      const d = fire(t, air);
      paths.forEach((p, i) => {
        p.setAttribute("d", d[i]);
      });
      head?.setAttribute(
        "transform",
        `translate(${now.x.toFixed(1)} ${now.y.toFixed(1)}) rotate(${(now.x * 0.16).toFixed(2)})`,
      );
      for (const e of ears)
        e.setAttribute(
          "transform",
          `translate(${(now.ear * 6).toFixed(1)} ${(-now.ear * 13).toFixed(1)}) rotate(${(now.ear * 9).toFixed(1)} 120 -170)`,
        );
      const lid = Math.max(0.001, now.open * (1 - now.glad));
      for (const e of eyes)
        e.setAttribute(
          "transform",
          `scale(${(1 + (1 - lid) * 0.12).toFixed(3)} ${lid.toFixed(3)})`,
        );
      for (const p of pupils)
        p.setAttribute("transform", `translate(${now.px.toFixed(1)} ${now.py.toFixed(1)})`);
      for (const g of glads) g.setAttribute("opacity", now.glad > 0.5 ? "1" : "0");
      mouth?.setAttribute("opacity", now.y > 16 ? "0" : "1");
      mouth?.setAttribute(
        "transform",
        `translate(${now.x.toFixed(1)} ${now.y.toFixed(1)}) scale(${(1 + now.glad * 0.24).toFixed(3)} ${(1 + now.glad * 0.45).toFixed(3)})`,
      );
      for (const p of paws)
        p.setAttribute("transform", `translate(0 ${(Math.max(0, now.y) * 0.12).toFixed(1)})`);
      rod.setAttribute(
        "transform",
        `translate(936 ${GROUND - 12}) rotate(${(24 + now.tilt).toFixed(2)})`,
      );
    };

    const run = (ms: number) => {
      frame = requestAnimationFrame(run);
      if (!seen) {
        then = 0;
        return;
      }
      const dt = Math.min(0.04, then ? (ms - then) / 1000 : 0.016);
      then = ms;
      const t = ms / 1000;
      const soft = (rate: number) => 1 - Math.exp(-dt * rate);

      let wild = 0;
      air.forEach((a, i) => {
        speed[i] += (-a.push * 26 - speed[i] * 3.4) * dt;
        a.push = clamp(a.push + speed[i] * dt, -2.2, 2.2);
        a.heat *= Math.exp(-dt * 0.75);
        wild += Math.abs(a.push) * 0.25 + a.heat;
      });

      due -= dt * (1 + wild * 0.9);
      if (due < 0) {
        due = 0.42 + Math.random() * 0.3;
        const p = tip(Math.floor(Math.random() * tongues.length));
        spark(p.x, p.y, 1);
      }
      bits.forEach((el, i) => {
        const b = alive[i];
        if (!b) return;
        b.age += dt;
        const k = b.age / b.life;
        if (k >= 1) {
          alive[i] = null;
          el.setAttribute("opacity", "0");
          return;
        }
        b.vx += Math.sin(t * 4 + i * 1.7) * 90 * dt;
        b.vy *= Math.exp(-dt * 0.5);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const size = b.size * Math.min(1, k * 8) * (1 - k) ** 0.6;
        el.setAttribute("opacity", "1");
        el.setAttribute(
          "transform",
          `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(Math.atan2(b.vx, -b.vy) * 57).toFixed(0)}) scale(${size.toFixed(3)})`,
        );
      });

      if (flying >= 0) {
        flying += dt / 0.85;
        const k = Math.min(1, flying);
        const x = from.x + (HEARTH.x - from.x) * k;
        const top = Math.min(from.y, HEARTH.y) - 300;
        const y = (1 - k) ** 2 * from.y + 2 * k * (1 - k) * top + k * k * HEARTH.y;
        wood.setAttribute("opacity", "1");
        wood.setAttribute(
          "transform",
          `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(k * 400 - 20).toFixed(1)}) scale(${(0.7 + Math.min(1, k * 4) * 0.35).toFixed(2)})`,
        );
        at = { x, y };
        if (k === 1) land();
      }

      joy = Math.max(0, joy - dt);
      scare = Math.max(0, scare - dt * 1.3);
      blink -= dt;
      if (blink < -0.12) blink = 1.8 + Math.random() * 3.4;
      const hide = clamp(scare, 0, 1);
      const dx = at.x - NOSE;
      const dy = at.y - EYES;
      const far = Math.hypot(dx, dy) + 90;
      now.px += ((dx / far) * 8.5 - now.px) * soft(14);
      now.py += ((dy / far) * 9.5 - now.py) * soft(14);
      now.x += (clamp(dx * 0.035, -20, 20) - now.x) * soft(5);
      const aim =
        hide * 118 -
        (joy > 0 ? 16 + Math.abs(Math.sin(t * 7)) * 15 : 0) -
        (flying >= 0 ? 26 : 0) +
        Math.sin(t * 1.6) * 3;
      now.vy += ((aim - now.y) * 190 - now.vy * 19) * dt;
      now.y += now.vy * dt;
      now.glad += ((joy > 0 && flying < 0 ? 1 : 0) - now.glad) * soft(18);
      const wide = flying >= 0 ? 1.18 : 1;
      now.open += ((blink < 0 ? 0.04 : wide - hide * 0.35) - now.open) * soft(32);
      now.ear += ((joy > 0 || flying >= 0 ? 1 : -hide) - now.ear) * soft(10);
      const lift =
        joy > 0 ? Math.sin(t * 9) * 5 - 6 : Math.sin(t * 1.1) * 2.5 + clamp(dx * 0.006, -4, 4);
      now.vt += ((lift - now.tilt) * 90 - now.vt * 9) * dt;
      now.tilt += now.vt * dt;
      sweet?.setAttribute("transform", `rotate(${(-now.vt * 0.12).toFixed(2)})`);
      draw(t);
    };

    const move = (e: PointerEvent) => {
      const p = place(e.clientX, e.clientY);
      const t = performance.now();
      if (flying < 0) at = p;
      if (last && t - last.t < 160 && p.y < GROUND + 30 && p.y > -140) {
        const vx = clamp((p.x - last.x) / Math.max(8, t - last.t), -4, 4);
        const force = Math.abs(vx);
        tongues.forEach((g, i) => {
          const near = Math.exp(-(((g.x + g.w / 2 - p.x) / 150) ** 2));
          speed[i] += vx * near * 2.1;
          air[i].heat = Math.min(0.9, air[i].heat + force * near * 0.03);
        });
        if (force > 1.1 && Math.random() < 0.3) spark(p.x, Math.min(p.y + 40, GROUND - 40), 1.2);
        if (force > 1.7 && Math.abs(p.x - NOSE) < 260 && p.y > 90)
          scare = Math.min(1.5, scare + force * 0.12);
      }
      last = { x: p.x, y: p.y, t };
    };
    const poke = (e: PointerEvent) => {
      const p = place(e.clientX, e.clientY);
      if (still || p.y > GROUND) return;
      if (Math.abs(p.x - NOSE) < 180 && p.y > GROUND - 240) {
        scare = 1.5;
        return;
      }
      tongues.forEach((g, i) => {
        const near = Math.exp(-(((g.x + g.w / 2 - p.x) / 130) ** 2));
        air[i].heat = Math.min(1.1, air[i].heat + near * 0.7);
        speed[i] += Math.sign(g.x + g.w / 2 - p.x) * near * 3;
      });
      for (let i = 0; i < 9; i++) spark(p.x + (Math.random() - 0.5) * 50, p.y, 1.5);
    };

    feed.current = () => {
      if (still) {
        for (const a of air) a.heat = 0.5;
        now.glad = 1;
        now.y = -14;
        now.ear = 1;
        draw(0);
        return;
      }
      const r = button.current?.getBoundingClientRect();
      if (r) from = place(r.left + r.width / 2, r.top + r.height / 2);
      scare = 0;
      flying = 0;
    };

    draw(0);
    if (still) return;
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
    });
    io.observe(box);
    window.addEventListener("pointermove", move, { passive: true });
    box.addEventListener("pointerdown", poke);
    frame = requestAnimationFrame(run);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("pointermove", move);
      box.removeEventListener("pointerdown", poke);
    };
  }, []);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.currentTarget.reset();
    setSent((n) => n + 1);
    feed.current();
  };

  return (
    <footer className={s.foot}>
      <div ref={scene} className={s.scene} aria-hidden="true">
        <svg ref={art} viewBox={`0 0 ${WIDTH} ${GROUND}`} className={s.art} aria-hidden="true">
          <g ref={sparks} className={s.fire}>
            {POOL.map((i) => (
              <path key={i} d={BITS[i % 3]} opacity="0" />
            ))}
          </g>
          {/* What is below the ground is out of sight. */}
          <clipPath id="fire-ground">
            <rect x="-1200" y="-900" width="3840" height={GROUND + 900} />
          </clipPath>
          <g clipPath="url(#fire-ground)">
            <Stick ref={stick} />
            <g transform={`translate(${NOSE} ${GROUND})`}>
              <Badger ref={badger} />
            </g>
          </g>
          <g ref={flames} className={s.fire}>
            <path d={start[0]} />
            <path d={start[1]} />
          </g>
          <rect x="-1200" y={GROUND - 2} width="3840" height="8" className={s.fire} />
          <g transform={`translate(${NOSE} ${GROUND})`}>
            <Mouth />
            <Paw x={-228} data-part="paw" />
            <Paw x={220} data-part="paw" />
          </g>
          <Log ref={log} />
        </svg>
      </div>

      <div className={s.ground}>
        <nav aria-label="Pages">
          <h2>Around the fire</h2>
          <a href="#menu">The menu</a>
          <a href="#weddings">Weddings</a>
          <a href="#hire">Hire the pit</a>
          <a href="#dates">Open nights</a>
        </nav>

        <div className={s.talk}>
          <h1>Bring everyone. We’ll cook.</h1>
          <p aria-live="polite">
            {sent
              ? "Your log is on. We’ll write back before it burns down."
              : "Leave your email and throw a log on. We’ll take it from there."}
          </p>
          <form onSubmit={send}>
            <label>
              <span className={s.srOnly}>Your email</span>
              <input
                type="email"
                name="email"
                placeholder="Your email"
                autoComplete="email"
                required
              />
            </label>
            <button ref={button} type="submit">
              {sent ? "One more log" : "Throw a log on"}
            </button>
          </form>
        </div>

        <address>
          <h2>Kiln Yard</h2>
          <p>
            Station Road
            <br />
            Hebden Bridge HX7
          </p>
          <a href="mailto:hello@brockandash.example">hello@brockandash.example</a>
          <small>© 2026 Brock &amp; Ash</small>
        </address>
      </div>

      <p className={s.name}>Brock &amp; Ash</p>
    </footer>
  );
}
