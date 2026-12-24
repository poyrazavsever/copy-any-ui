"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { Comb } from "./comb";
import { fur, type Pose, VIEW } from "./fur";
import s from "./lost-monster.module.css";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const NOSE = { x: 0, y: 0.24 };
/** The breath is held this long, then it all comes out. */
const ACHOO = 1.25;
const FLUFF = Array.from({ length: 26 }, (_, i) => i);

export function Ruffle() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const act = useRef({ sneeze: () => {}, show: (_: boolean) => {} });

  useEffect(() => {
    const box = stage.current;
    const face = canvas.current;
    if (!box || !face) return;
    const coat = fur(face);
    if (!coat) return;

    const comb = new Comb();
    const still = calm();
    const pose: Pose = {
      yaw: 0,
      sx: 1,
      sy: 1,
      lean: 0,
      time: 0,
      wind: 0.05,
      gust: [0, 0, 0],
      arms: [
        [0.2, 0.25, 0.1, 0.98],
        [0.2, 0.25, 0.1, 0.98],
      ],
      gaze: [0, 0],
      lidTop: 0.16,
      lidLow: 0.05,
      open: 0.16,
      smile: -0.45,
      sad: 0.9,
    };
    let frame = 0;
    let then = 0;
    let seen = true;
    let share = 1;
    const paces: number[] = [];

    let at = { x: 0, y: -0.2 };
    let last: { x: number; y: number } | null = null;
    let fresh = performance.now() / 1000 - 5;
    let tickle = 0;
    let laugh = 0;
    let laughed = 0;
    let sneeze = -1;
    let blown = false;
    let wanted = false;
    let point = 0;
    let blink = 2.6;
    let bounce = 0;
    let bounceV = 0;
    let sway = 0;
    let swayV = 0;

    const world = (x: number, y: number) => {
      const r = face.getBoundingClientRect();
      return {
        x: (((x - r.left) / r.width) * 2 - 1) * VIEW.x,
        y: (1 - ((y - r.top) / r.height) * 2) * VIEW.h + VIEW.y,
      };
    };
    const onBody = (p: { x: number; y: number }) =>
      (p.x / 1.3) ** 2 + ((p.y + 0.05) / 1.6) ** 2 < 1;

    const burst = () => {
      blown = true;
      comb.blow(NOSE.x, NOSE.y - 0.3, 17);
      bounceV -= 3.4;
      const r = face.getBoundingClientRect();
      const unit = r.width / (VIEW.x * 2);
      box.querySelectorAll<HTMLElement>("[data-digit]").forEach((el, i) => {
        const way = i ? 1 : -1;
        el.animate(
          [
            { transform: "none", easing: "cubic-bezier(.1,.8,.3,1)" },
            {
              transform: `translateX(${way * 5}%) rotate(${way * 9}deg)`,
              offset: 0.14,
              easing: "cubic-bezier(.4,0,.5,1)",
            },
            { transform: `rotate(${way * -4}deg)`, offset: 0.4, easing: "cubic-bezier(.4,0,.5,1)" },
            {
              transform: `rotate(${way * 1.6}deg)`,
              offset: 0.68,
              easing: "cubic-bezier(.4,0,.5,1)",
            },
            { transform: "none" },
          ],
          { duration: 1500 },
        );
      });
      box.querySelectorAll<HTMLElement>("[data-fluff]").forEach((el, i) => {
        const a = (i / FLUFF.length) * Math.PI * 2 + ((i * 37) % 10) * 0.05;
        const far = unit * (1.2 + ((i * 53) % 17) * 0.075);
        const x = Math.cos(a) * far;
        const y = Math.sin(a) * far * 0.75;
        const spin = ((i * 71) % 300) - 150;
        el.animate(
          [
            { transform: "translate(0,0) rotate(0deg) scale(.4)", opacity: 0 },
            { opacity: 1, offset: 0.05 },
            {
              transform: `translate(${x}px,${y}px) rotate(${spin}deg) scale(1)`,
              opacity: 1,
              offset: 0.3,
              easing: "cubic-bezier(.4,0,.6,1)",
            },
            {
              transform: `translate(${x * 1.12 + 14}px,${y + unit * 0.7}px) rotate(${spin * 1.8}deg)`,
              opacity: 0,
            },
          ],
          { duration: 1700 + ((i * 29) % 900), easing: "cubic-bezier(.08,.8,.25,1)" },
        );
      });
    };

    const think = (t: number, dt: number) => {
      const soft = (rate: number) => 1 - Math.exp(-dt * rate);
      const go = (v: number, to: number, rate: number) => v + (to - v) * soft(rate);
      tickle = Math.max(0, tickle - dt * (1.1 + tickle * 0.35));
      const quiet = t - fresh;
      const awake = quiet < 4;
      const over = last !== null && awake && onBody(last);

      if (sneeze < 0) {
        const laughing = tickle > (laugh > 0.4 ? 0.7 : 2);
        laugh = go(laugh, laughing ? 1 : 0, laughing ? 9 : 4);
        if (laughing) laughed += dt;
        else laughed = Math.max(0, laughed - dt * 0.2);
        if (laughed > 2.8) {
          laughed = 0;
          sneeze = 0;
        }
      } else {
        laugh = go(laugh, 0, 12);
        sneeze += dt;
        if (sneeze > ACHOO && !blown) burst();
        if (sneeze > ACHOO + 0.75) {
          sneeze = -1;
          blown = false;
          tickle = 0;
          point = 4.2;
        }
      }
      // Left alone for a while, it remembers what it was going to say.
      const beat = quiet % 14;
      if (quiet > 9 && beat > 9 && beat < 9.1) point = 3;
      point = Math.max(0, point - dt);
      const shows = (wanted || point > 0) && sneeze < 0 && laugh < 0.3;

      blink -= dt;
      if (blink < -0.13) blink = 2.2 + ((t * 7.3) % 3);
      const shut = blink < 0 ? 1 : 0;

      // Breath in three short pulls, then the sneeze.
      const pull =
        sneeze < 0 || blown ? 0 : (Math.min(3, Math.floor(sneeze / 0.33) + 1) / 3) ** 0.8;
      const out = blown ? Math.exp(-(sneeze - ACHOO) * 3) : 0;

      const look = shows
        ? { x: 0.05, y: -2.6 }
        : awake
          ? at
          : { x: Math.sin(t * 0.43) * 1.9, y: 0.35 + Math.sin(t * 0.31 + 1) * 0.7 };
      const dx = look.x;
      const dy = look.y - 0.5;
      const reach = Math.hypot(dx, dy) + 1.1;
      const hold = laugh > 0.3 || sneeze >= 0;
      pose.gaze[0] = go(pose.gaze[0], hold ? 0 : (dx / reach) * 0.85, 13);
      pose.gaze[1] = go(pose.gaze[1], hold ? 0.12 : (dy / reach) * 0.8, 13);
      pose.yaw = go(pose.yaw, clamp(dx * 0.16, -0.34, 0.34), 5);

      pose.lidTop = go(
        pose.lidTop,
        Math.max(shut, pull * 0.8, blown ? 1 : 0, 0.14),
        blown ? 40 : 26,
      );
      pose.lidLow = go(pose.lidLow, Math.max(laugh, blown ? 0.7 : 0, over ? 0.25 : 0.05), 14);
      const gay = laugh > 0.3 ? 1 : shows ? 0.55 : over ? 0.6 : -0.45;
      pose.smile = go(pose.smile, sneeze >= 0 ? -0.1 : gay, 9);
      pose.sad = go(pose.sad, gay > 0 || sneeze >= 0 ? 0 : 0.9, 7);
      const says = shows ? 0.3 + 0.14 * Math.sin(t * 13) : over ? 0.28 : 0.15;
      const mouth = sneeze >= 0 ? (blown ? 0.25 + out * 0.8 : 0.2 + pull * 0.4) : says;
      pose.open = go(pose.open, mouth + laugh * (0.34 + 0.12 * Math.sin(t * 21)), 22);

      const [l, r] = pose.arms;
      const flap = Math.sin(t * 23) * 0.16 * laugh;
      const idle = Math.sin(t * 1.5) * 0.04;
      const lift = pull * 0.55 + out * 0.5;
      const left = [
        0.24 + idle + lift + laugh * 0.35 + flap,
        0.3 + lift * 1.1 - laugh * 1.7,
        0.1,
        0.98,
      ];
      const right = shows
        ? [0.5, -2, 0.78, 1.26 + Math.sin(t * 9) * 0.14]
        : [0.24 - idle + lift + laugh * 0.35 - flap, 0.3 + lift * 1.1 - laugh * 1.7, 0.1, 0.98];
      left[2] += laugh * 0.75;
      if (!shows) right[2] += laugh * 0.75;
      for (let i = 0; i < 4; i++) {
        l[i] = go(l[i], left[i], 11);
        r[i] = go(r[i], right[i], 9);
      }

      bounceV += ((pull * 0.075 - bounce) * 210 - bounceV * 13) * dt;
      bounce += bounceV * dt;
      swayV += ((at.x - sway) * 0 - sway * 60 - swayV * 8) * dt;
      sway += swayV * dt;
      const jig = Math.sin(t * 27) * 0.022 * laugh;
      pose.sy = 1 + bounce + jig + Math.sin(t * 1.7) * 0.011;
      pose.sx = 1 / Math.sqrt(pose.sy);
      pose.lean = sway + Math.sin(t * 13.5) * 0.02 * laugh;
      pose.gust = [0, pull * 0.25, out * 1.2];
      pose.time = t;
    };

    const paint = () => coat.draw(pose, comb.now, share);

    const run = (ms: number) => {
      frame = requestAnimationFrame(run);
      if (!seen) {
        then = 0;
        return;
      }
      const gap = then ? ms - then : 16;
      const dt = Math.min(0.04, gap / 1000);
      then = ms;
      // A slow machine gets fewer, thicker hairs.
      if (gap < 200 && paces.length < 45 && share > 0.3) {
        paces.push(gap);
        if (paces.length === 45) {
          const mid = paces.slice(5).sort((a, b) => a - b)[20];
          if (mid > 23) {
            share *= 0.55;
            paces.length = 0;
          }
        }
      }
      think(ms / 1000, dt);
      comb.tick(dt / 2);
      comb.tick(dt / 2);
      paint();
    };

    const move = (e: PointerEvent) => {
      const p = world(e.clientX, e.clientY);
      const t = performance.now() / 1000;
      at = p;
      if (last && t - fresh < 0.25 && (onBody(p) || onBody(last))) {
        const far = Math.min(0.3, Math.hypot(p.x - last.x, p.y - last.y));
        comb.stroke(last.x, last.y, p.x, p.y);
        tickle = Math.min(4, tickle + far * 0.62);
        if (Math.hypot(p.x - NOSE.x, p.y - NOSE.y) < 0.2) laughed += far * 0.5;
        swayV += clamp((p.x - last.x) * 0.3, -0.12, 0.12);
        if (still) {
          comb.settle();
          paint();
        }
      }
      last = p;
      fresh = t;
    };
    const tap = (e: PointerEvent) => {
      const p = world(e.clientX, e.clientY);
      at = p;
      last = p;
      fresh = performance.now() / 1000;
      if (!onBody(p) || still) return;
      tickle = Math.max(tickle, 2.9);
      comb.blow(p.x, p.y, 3.4);
      bounceV -= 1.1;
    };

    const size = () => {
      coat.size();
      paint();
    };
    act.current = {
      sneeze: () => {
        if (still) {
          comb.blow(NOSE.x, NOSE.y, 17);
          comb.tick(0.02);
          paint();
        } else if (sneeze < 0) sneeze = 0;
      },
      show: (on) => {
        wanted = on;
        if (!still) return;
        pose.arms[1] = on ? [0.5, -2, 0.78, 1.3] : [0.2, 0.25, 0.1, 0.98];
        pose.gaze = on ? [0, -0.6] : [0, 0];
        pose.smile = on ? 0.55 : -0.45;
        pose.sad = on ? 0 : 0.9;
        paint();
      },
    };
    size();
    box.dataset.ready = "";
    const ro = new ResizeObserver(size);
    ro.observe(face);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
    });
    io.observe(face);
    window.addEventListener("pointermove", move, { passive: true });
    face.addEventListener("pointerdown", tap);
    if (!still) frame = requestAnimationFrame(run);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      face.removeEventListener("pointerdown", tap);
    };
  }, []);

  const show = (on: boolean) => () => act.current.show(on);

  return (
    <div className={s.page}>
      <header className={s.top}>
        <a href="#home" className={s.brand}>
          Muddle
        </a>
        <a href="#search" className={s.find}>
          Search toys
        </a>
      </header>

      <div ref={stage} className={s.stage} aria-hidden="true">
        <span data-digit="">4</span>
        <div className={s.zero}>
          <i className={s.shadow} />
          {/* biome-ignore lint/performance/noImgElement: static block */}
          <img src="/blocks/lost-monster/ruffle.webp" width={960} height={1008} alt="" />
          <canvas ref={canvas} />
          {FLUFF.map((i) => (
            <i key={i} data-fluff="" />
          ))}
        </div>
        <span data-digit="">4</span>
      </div>

      <div className={s.words}>
        <h1>This isn’t the way home</h1>
        <p>Ruffle took a wrong turn too, but knows where the door is.</p>
        <div className={s.keys}>
          <a
            href="#home"
            className={s.home}
            onPointerEnter={show(true)}
            onPointerLeave={show(false)}
            onFocus={show(true)}
            onBlur={show(false)}
          >
            <ArrowLeft aria-hidden="true" />
            Take me home
          </a>
          <button type="button" className={s.tickle} onClick={() => act.current.sneeze()}>
            Tickle Ruffle’s nose
          </button>
        </div>
      </div>
    </div>
  );
}
