"use client";

import { ArrowUp } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { type Colors, createClay, linear, type Pose, type Spot } from "./clay";
import { crew } from "./crew";
import s from "./little-crew.module.css";

type Body = Pose & {
  speed: { lookX: number; lookY: number; lean: number; squash: number; hop: number };
  nextBlink: number;
  blink: number;
  holds: boolean;
  waveUntil: number;
};

const flight = 0.46;
/** Where a held letter sits above the floor. Its top edge stays under the eyes. */
const chest = 0.45;
const chin = 0.85;

const rest = (i: number): Body => ({
  lookX: 0,
  lookY: 0,
  lean: 0,
  squash: 1,
  hop: 0,
  lid: 1,
  hold: i === 0 ? 1 : 0,
  wave: 0,
  breath: 0,
  speed: { lookX: 0, lookY: 0, lean: 0, squash: 0, hop: 0 },
  nextBlink: 1.4 + i * 0.83,
  blink: -1,
  holds: i === 0,
  waveUntil: 0,
});

export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const letter = useRef<HTMLDivElement>(null);
  const act = useRef({ hop: (_: number) => {}, pass: () => {}, finish: () => {} });
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = canvas.current;
    const list = row.current;
    const paper = letter.current;
    if (!node || !list || !paper) return;

    const style = getComputedStyle(node);
    const color = (name: string) => linear(style.getPropertyValue(name));
    const colors: Colors = crew.map(({ id }) => ({
      body: color(`--sec-${id}`),
      prop: color(`--sec-${id}-prop`),
      trim: color(`--sec-${id}-trim`),
    }));
    let draw: Parameters<Parameters<typeof createClay>[3]>[0] | undefined;
    const cancel = createClay(node, colors, color("--sec-eye"), (ready) => {
      draw = ready;
      settle();
      setReady(true);
    });

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const bodies = crew.map((_, i) => rest(i));
    let spots: Spot[] = [];
    let ratio = 1;
    let paperHeight = 80;
    let quality = 1;
    let frame = 0;
    let last = 0;
    let clock = 0;
    let slow = 0;
    let visible = true;
    let busyUntil = 3;
    let skip = false;
    const pointer = { x: 0, y: 0, until: 0 };
    // The letter: at someone, or on its way from one to the next.
    const post = { at: 0, to: 0, t: 1, way: 1, rush: false, landed: 0 };

    const measure = () => {
      const box = node.getBoundingClientRect();
      paperHeight = paper.offsetHeight;
      spots = [...list.querySelectorAll<HTMLElement>("[data-figure]")].map((f) => {
        const r = f.getBoundingClientRect();
        return {
          x: r.left - box.left + r.width / 2,
          floor: r.bottom - box.top,
          unit:
            Number.parseFloat(getComputedStyle(f).getPropertyValue("--unit-px")) || r.width / 2.2,
        };
      });
      ratio = Math.min(2, Math.max(1.25, devicePixelRatio)) * quality;
      const w = Math.round(box.width * ratio);
      const h = Math.round(box.height * ratio);
      if (node.width !== w || node.height !== h) {
        node.width = w;
        node.height = h;
      }
    };

    const place = () => {
      const from = spots[post.at];
      const to = spots[post.to];
      if (!from || !to) return;
      const t = post.t;
      const a = bodies[post.at];
      const b = bodies[post.to];
      const ease = t < 1 ? t * (0.72 + 0.28 * t) : 1;
      const lift = Math.min(chest * from.unit, chin * from.unit - paperHeight / 2);
      const heldA = from.floor - lift - a.hop * from.unit;
      const heldB = to.floor - lift - b.hop * to.unit;
      const x = from.x + a.lean * 3 + (to.x + b.lean * 3 - from.x - a.lean * 3) * ease;
      const arc = post.at === post.to ? 0 : Math.sin(Math.PI * t) * from.unit * 1.5;
      const y = heldA + (heldB - heldA) * ease - arc;
      const tilt = post.at === post.to ? 0 : Math.sin(Math.PI * 2 * t) * -13 * post.way;
      paper.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${tilt + a.lean * 5 - 3}deg)`;
      paper.style.setProperty("--fly", String(Math.sin(Math.PI * Math.min(1, t))));
    };

    const throwTo = (next: number) => {
      post.way = Math.sign(next - post.at) || 1;
      post.to = next;
      post.t = 0;
      const a = bodies[post.at];
      a.holds = false;
      a.waveUntil = clock + 0.3;
      a.speed.squash += 1.6;
      a.speed.hop = Math.max(a.speed.hop, 1.9);
      busyUntil = clock + 2;
    };
    const step = (dt: number) => {
      clock += dt;
      if (post.t < 1) {
        post.t = Math.min(1, post.t + dt / (post.rush ? flight * 0.68 : flight));
        const b = bodies[post.to];
        if (post.t > 0.42) b.holds = true;
        if (post.t === 1) {
          post.at = post.to;
          b.speed.squash -= 2.6;
          if (post.rush && post.at < crew.length - 1) throwTo(post.at + 1);
          else if (post.rush) {
            post.rush = false;
            bodies.forEach((body, i) => {
              setTimeout(() => {
                body.speed.hop = 3.6;
                body.waveUntil = clock + 0.7;
              }, i * 85);
            });
            busyUntil = clock + 3;
          }
        }
      }
      const box = node.getBoundingClientRect();
      const follow = clock < pointer.until;
      const paperX = (spots[post.at]?.x ?? 0) * (1 - post.t) + (spots[post.to]?.x ?? 0) * post.t;
      bodies.forEach((b, i) => {
        const spot = spots[i];
        if (!spot) return;
        let gx = 0;
        let gy = 0;
        const eyes = spot.floor - crew[i].height * 0.62 * spot.unit;
        const mail = post.t < 1 || clock < post.landed;
        if (mail && !(post.at === i && post.t === 1)) {
          gx = Math.max(-1, Math.min(1, (paperX - spot.x) / (spot.unit * 2.4)));
          gy = 0.1;
        } else if (follow) {
          const dx = (pointer.x - box.left - spot.x) / spot.unit;
          const dy = (eyes - (pointer.y - box.top)) / spot.unit;
          const far = Math.hypot(dx, dy, 2.1);
          gx = (dx / far) * 1.05;
          gy = (dy / far) * 1.05;
        } else {
          // Nobody around: they glance about, each in its own time.
          gx = Math.sin(Math.floor(clock * 0.45 + i * 0.37) * 2.4 + i * 1.7) * 0.5;
          gy = Math.sin(Math.floor(clock * 0.45 + i * 0.37) * 1.3 + i) * 0.2;
        }
        const pull = (
          key: "lookX" | "lookY" | "lean" | "squash",
          goal: number,
          k: number,
          c: number,
        ) => {
          b.speed[key] += ((goal - b[key]) * k - b.speed[key] * c) * dt;
          b[key] += b.speed[key] * dt;
        };
        pull("lookX", gx, 120, 17);
        pull("lookY", gy, 120, 17);
        pull("lean", gx * (crew[i].height > 2.4 ? 0.5 : 0.75), 60, 9.5);
        pull("squash", 1, 230, 11);
        if (b.hop > 0 || b.speed.hop > 0) {
          b.hop += b.speed.hop * dt;
          b.speed.hop -= 17 * dt;
          if (b.hop <= 0) {
            b.hop = 0;
            b.speed.squash += b.speed.hop * 0.62;
            b.speed.hop = 0;
          }
        }
        b.squash = Math.max(0.68, Math.min(1.28, b.squash));
        const toward = (now: number, goal: number, rate: number) =>
          now + (goal - now) * (1 - Math.exp(-dt * rate));
        b.hold = toward(b.hold, b.holds ? 1 : 0, 15);
        b.wave = toward(b.wave, clock < b.waveUntil ? 1 : 0, 14);
        b.breath = Math.sin(clock * 1.7 + i * 1.25);
        if (clock > b.nextBlink) {
          b.blink = 0;
          b.nextBlink = clock + 2.3 + ((i * 1.37 + clock * 0.77) % 2.6);
        }
        if (b.blink >= 0) {
          b.blink += dt / 0.17;
          b.lid = b.blink >= 1 ? 1 : Math.max(0.06, Math.abs(1 - 2 * b.blink));
          if (b.blink >= 1) b.blink = -1;
        }
      });
    };

    const paint = () => {
      draw?.(spots, bodies, ratio);
      place();
    };
    const tick = (now: number) => {
      frame = 0;
      const gap = last ? (now - last) / 1000 : 0.016;
      last = now;
      // Breathing alone does not need every frame.
      const calm = clock > busyUntil && clock > pointer.until - 3.2;
      skip = calm && !skip;
      let left = Math.min(0.05, gap);
      while (left > 0) {
        const dt = Math.min(left, 1 / 90);
        step(dt);
        left -= dt;
      }
      if (!skip) paint();
      // Slower machines get fewer pixels instead of fewer frames.
      slow = gap > 0.024 && gap < 0.2 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 14 && quality > 0.5) {
        quality *= 0.8;
        slow = 0;
        measure();
      }
      go();
    };
    const go = () => {
      if (frame || !visible || document.hidden || still.matches) return;
      frame = requestAnimationFrame(tick);
    };
    const settle = () => {
      measure();
      paint();
      last = 0;
      go();
    };

    act.current = {
      hop(i) {
        const b = bodies[i];
        if (still.matches || b.hop > 0.25) return;
        b.speed.squash -= 3.4;
        busyUntil = clock + 2;
        setTimeout(() => {
          b.speed.squash += 4.6;
          b.speed.hop = 4.7;
          if (!b.holds) b.waveUntil = clock + 0.55;
        }, 85);
      },
      pass() {
        post.landed = clock + 1.1;
        if (post.t < 1) return;
        const next = post.at + post.way;
        const to = next < 0 || next >= crew.length ? post.at - post.way : next;
        if (still.matches) {
          bodies[post.at].hold = 0;
          post.way = Math.sign(to - post.at);
          post.at = to;
          post.to = to;
          bodies[to].hold = 1;
          paint();
        } else throwTo(to);
      },
      finish() {
        const end = crew.length - 1;
        if (still.matches) {
          bodies[post.at].hold = 0;
          bodies[end].hold = 1;
          post.at = end;
          post.to = end;
          paint();
          return;
        }
        post.rush = true;
        post.landed = clock + 3;
        busyUntil = clock + 5;
        if (post.t === 1) {
          if (post.at === end) throwTo(end);
          else throwTo(post.at + 1);
        }
      },
    };

    const move = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.until = clock + 5;
    };
    const show = () => {
      last = 0;
      go();
    };
    const resize = new ResizeObserver(settle);
    resize.observe(node);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      show();
    });
    view.observe(node);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    document.addEventListener("visibilitychange", show);
    still.addEventListener("change", show);
    settle();
    paper.dataset.placed = "true";

    return () => {
      cancel();
      cancelAnimationFrame(frame);
      visible = false;
      resize.disconnect();
      view.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      document.removeEventListener("visibilitychange", show);
      still.removeEventListener("change", show);
    };
  }, []);

  function send(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    setSent(true);
    act.current.finish();
  }

  return (
    <>
      <form className={s.form} onSubmit={send}>
        <label htmlFor="crew-line" className={s.srOnly}>
          Write to the crew
        </label>
        <input
          id="crew-line"
          value={text}
          maxLength={90}
          autoComplete="off"
          placeholder="Write them a line"
          onChange={(event) => {
            setText(event.target.value);
            setSent(false);
            act.current.pass();
          }}
        />
        <button type="submit" aria-label="Send to the crew">
          <ArrowUp aria-hidden="true" />
        </button>
        <p className={s.status} role="status">
          {sent && "Pip has it. You will find an answer in your drafts."}
        </p>
      </form>

      <div className={s.stage}>
        <canvas ref={canvas} className={s.canvas} data-ready={ready || undefined} />
        <ul ref={row} className={s.row}>
          {crew.map((member, i) => (
            <li key={member.id}>
              <button
                type="button"
                className={s.figure}
                data-figure={member.id}
                onClick={() => act.current.hop(i)}
                aria-label={`${member.name} ${member.job}. Make ${member.name} hop`}
              >
                {!ready && (
                  // biome-ignore lint/performance/noImgElement: static block
                  <img
                    src={`/blocks/little-crew/${member.id}.webp`}
                    width={600}
                    height={694}
                    alt=""
                  />
                )}
              </button>
              <p className={s.tag}>
                <b>{member.name}</b> {member.job}
              </p>
            </li>
          ))}
        </ul>
        <div ref={letter} className={s.letter} aria-hidden="true">
          <span className={s.stamp} />
          <span className={s.words}>{text || "Hello, is the blue vase still there?"}</span>
        </div>
      </div>
    </>
  );
}
