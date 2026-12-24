"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import s from "./about-studio.module.css";
import { PROJECTS, picture } from "./projects";

const LINES = ["The", "Studio"];
const TILE_MAX = 0.56; // height of a whole picture, as a share of the stage
const LIFT = 0.25; // how far the pointer pulls a picture up
const GRAVITY = 2600;

type Tile = {
  el: HTMLElement;
  img: HTMLElement;
  x0: number;
  x1: number;
  rest: number;
  focus: number;
  h: number;
  v: number;
};
type Letter = {
  el: HTMLElement;
  x0: number;
  x1: number;
  line: number;
  floor: number;
  u: number;
  v: number;
  tilt: number;
  size: number;
};

/**
 * Pictures are pillars on springs, letters are loose blocks standing on them: a pillar that comes up
 * carries its letters, and when it drops they fall back under gravity and bounce once.
 */
export function Skyline() {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = stage.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tiles: Tile[] = [];
    let letters: Letter[] = [];
    let H = 0;
    let W = 0;
    let raf = 0;
    let last = 0;
    let seen = true;
    let aim = 0; // pointer, in px
    let want = 0; // 0 when nobody is there, 1 when someone is
    let intro = 0; // seconds into the opening wave, negative once it is over
    let letGo: ReturnType<typeof setTimeout> | undefined;

    const measure = () => {
      H = root.clientHeight;
      W = root.clientWidth;
      const old = tiles;
      tiles = [...root.querySelectorAll<HTMLElement>("[data-tile]")]
        .filter((el) => el.offsetWidth > 0)
        .map((el, i) => {
          const rest = Number(el.dataset.rest) * H;
          return {
            el,
            img: el.querySelector("img") as HTMLElement,
            x0: el.offsetLeft,
            x1: el.offsetLeft + el.offsetWidth,
            rest,
            focus: Number(el.dataset.focus) * H * TILE_MAX,
            h: old[i] ? rest + (old[i].h - old[i].rest) : rest,
            v: 0,
          };
        });
      const was = new Map(letters.map((l) => [l.el, l]));
      letters = [...root.querySelectorAll<HTMLElement>("[data-letter]")].map((el) => {
        let x = 0;
        let y = 0;
        for (
          let n: HTMLElement | null = el;
          n && n !== root;
          n = n.offsetParent as HTMLElement | null
        ) {
          x += n.offsetLeft;
          y += n.offsetTop;
        }
        return {
          el,
          x0: x + el.offsetWidth * 0.1,
          x1: x + el.offsetWidth * 0.9,
          line: Number(el.dataset.line),
          floor: H - (y + el.offsetHeight),
          u: was.get(el)?.u ?? 0,
          v: 0,
          tilt: was.get(el)?.tilt ?? 0,
          size: el.offsetHeight,
        };
      });
      // Letters lower down first: the line above may be standing on them.
      letters.sort((a, b) => a.floor - b.floor);
      wake();
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.024, (now - last) / 1000 || 0.016);
      last = now;
      let x = aim;
      let pull = want;
      if (intro >= 0) {
        intro += dt;
        const t = intro / 2.3;
        x = (-0.15 + 1.3 * t) * W;
        pull = 0.85;
        if (t >= 1) intro = -1;
      }
      let busy = intro >= 0;
      const reach = Math.max(W * 0.115, 60);

      for (const t of tiles) {
        const far = (x - (t.x0 + t.x1) / 2) / reach;
        const goal = Math.min(H * TILE_MAX, t.rest + pull * LIFT * H * Math.exp(-far * far));
        t.v += ((goal - t.h) * 130 - t.v * 17) * dt;
        t.h = Math.min(H * TILE_MAX, t.h + t.v * dt);
        if (Math.abs(goal - t.h) < 0.3 && Math.abs(t.v) < 2) {
          t.h = goal;
          t.v = 0;
        } else busy = true;
        const open = Math.max(0, Math.min(1, (t.h - t.rest) / (H * TILE_MAX - t.rest)));
        t.el.style.transform = `translate3d(0, ${(H * TILE_MAX - t.h).toFixed(2)}px, 0)`;
        t.img.style.transform = `translate3d(0, ${(-t.focus * (1 - open)).toFixed(2)}px, 0)`;
      }

      for (const l of letters) {
        let left = 0;
        let right = 0;
        let speed = 0;
        const mid = (l.x0 + l.x1) / 2;
        const lean = (from: number, to: number, top: number, v: number) => {
          if (to <= l.x0 || from >= l.x1) return;
          if (from < mid) left = Math.max(left, top);
          if (to > mid) right = Math.max(right, top);
          if (top >= Math.max(left, right)) speed = v;
        };
        for (const t of tiles) lean(t.x0, t.x1, t.h, t.v);
        for (const o of letters) if (o.line > l.line) lean(o.x0, o.x1, l.floor + o.u, o.v);
        const push = Math.max(0, Math.max(left, right) - l.floor);
        l.v -= GRAVITY * dt;
        l.u += l.v * dt;
        if (l.u <= push) {
          l.u = push;
          l.v = push > 0 && speed > 0 ? speed : l.v < -160 ? -l.v * 0.24 : 0;
        }
        if (l.v !== 0) busy = true;
        // Standing on two uneven pillars, it leans towards the lower one.
        const slope =
          push > 1 && l.u - push < 4
            ? (Math.max(left, l.floor) - Math.max(right, l.floor)) / l.size
            : 0;
        const tilt = Math.max(-7, Math.min(7, slope * 16));
        l.tilt += (tilt - l.tilt) * (1 - Math.exp(-14 * dt));
        if (Math.abs(tilt - l.tilt) > 0.02) busy = true;
        else l.tilt = tilt;
        l.el.style.transform = `translate3d(0, ${(-l.u).toFixed(2)}px, 0) rotate(${l.tilt.toFixed(2)}deg)`;
      }
      if (busy && seen) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (raf || !seen) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const at = (e: PointerEvent) => {
      clearTimeout(letGo);
      aim = e.clientX - root.getBoundingClientRect().left;
      want = 1;
      intro = -1;
      wake();
    };
    const gone = (e?: Event) => {
      clearTimeout(letGo);
      const touch = e instanceof PointerEvent && e.pointerType !== "mouse";
      letGo = setTimeout(
        () => {
          want = 0;
          wake();
        },
        touch ? 700 : 0,
      );
    };
    const focus = (e: FocusEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-tile]");
      if (!el?.matches(":has(:focus-visible)")) return;
      clearTimeout(letGo);
      aim = el.offsetLeft + el.offsetWidth / 2;
      want = 1;
      intro = -1;
      wake();
    };

    measure();
    document.fonts.ready.then(measure);
    const size = new ResizeObserver(measure);
    size.observe(root);
    const view = new IntersectionObserver(([e]) => {
      seen = !!e?.isIntersecting;
      if (seen) wake();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    view.observe(root);
    root.addEventListener("pointerdown", at);
    root.addEventListener("pointermove", at);
    root.addEventListener("pointerleave", gone);
    root.addEventListener("pointercancel", gone);
    root.addEventListener("focusin", focus);
    root.addEventListener("focusout", gone);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(letGo);
      size.disconnect();
      view.disconnect();
      root.removeEventListener("pointerdown", at);
      root.removeEventListener("pointermove", at);
      root.removeEventListener("pointerleave", gone);
      root.removeEventListener("pointercancel", gone);
      root.removeEventListener("focusin", focus);
      root.removeEventListener("focusout", gone);
    };
  }, []);

  return (
    <div ref={stage} className={s.stage}>
      <h1 className={s.title}>
        <span className={s.srOnly}>The Studio</span>
        {LINES.map((word, line) => (
          <span key={word} aria-hidden="true" className={s.line}>
            {[...word].map((c, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed letters
              <span key={i} data-letter data-line={line}>
                {c}
              </span>
            ))}
          </span>
        ))}
      </h1>
      <ul className={s.row} aria-label="Buildings">
        {PROJECTS.map((p) => (
          <li
            key={p.id}
            data-tile
            data-rest={p.rest}
            data-focus={p.focus}
            style={{ "--wide": p.wide, "--rest": p.rest, "--focus": p.focus } as CSSProperties}
          >
            <a href={`#${p.id}`} aria-label={`${p.name}, ${p.place}`} draggable={false}>
              {/* biome-ignore lint/performance/noImgElement: static block */}
              <img src={picture(p.id)} width={620} height={1364} alt={p.alt} draggable={false} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
