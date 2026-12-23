"use client";

import { useEffect, useRef } from "react";
import s from "./bakery.module.css";

const W = 1040;
const H = 740;
/** Side of the coarse grid used to find edges and to weigh what is left. */
const STEP = 10;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

type Flake = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: number;
  spin: number;
  size: number;
  shade: number;
  rest: number;
};

/** The outline of a mouthful: a round bite with the marks of the teeth along it. */
function bitePath(x: number, y: number, r: number, turn: number) {
  const p = new Path2D();
  const teeth = 9;
  p.arc(x, y, r * 0.9, 0, Math.PI * 2);
  for (let i = 0; i < teeth; i++) {
    const a = turn + (i / teeth) * Math.PI * 2;
    const k = r * (0.29 + 0.05 * Math.sin(i * 2.7 + turn));
    const cx = x + Math.cos(a) * r * 0.78;
    const cy = y + Math.sin(a) * r * 0.78;
    p.moveTo(cx + k, cy);
    p.arc(cx, cy, k, 0, Math.PI * 2);
  }
  return p;
}

/** Three croissants. Each click bites where you clicked; when one is finished, a warm one lands. */
export function CroissantRow() {
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = row.current;
    const air = root?.querySelector<HTMLCanvasElement>(`.${s.flakes}`);
    const sky = air?.getContext("2d");
    if (!root || !air || !sky) return;
    const colours = getComputedStyle(root);
    const shades = ["--page-crust", "--page-tan", "--page-tan-light"].map((v) =>
      colours.getPropertyValue(v),
    );
    const stop = new AbortController();
    const flakes: Flake[] = [];
    let frame = 0;
    let last = 0;

    function resize() {
      if (!air || !root) return;
      const dpr = Math.min(devicePixelRatio, 2);
      air.width = root.clientWidth * dpr;
      air.height = root.clientHeight * dpr;
      sky?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function fall(now: number) {
      if (!sky || !root) return;
      const dt = Math.min(now - last, 40) / 1000;
      last = now;
      const floor = root.clientHeight - 8;
      sky.clearRect(0, 0, root.clientWidth, root.clientHeight);
      for (let i = flakes.length - 1; i >= 0; i--) {
        const f = flakes[i];
        if (f.y < floor) {
          f.vy += 1500 * dt;
          f.vx *= 0.985;
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.turn += f.spin * dt;
          if (f.y >= floor) {
            f.y = f.vy > 260 ? floor - 0.1 : floor;
            f.vy *= -0.28;
          }
        } else f.rest += dt;
        if (f.rest > 1.6) {
          flakes.splice(i, 1);
          continue;
        }
        sky.save();
        sky.globalAlpha = Math.min(1, (1.6 - f.rest) * 2);
        sky.translate(f.x, f.y);
        sky.rotate(f.turn);
        sky.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(f.turn * 1.7)));
        sky.fillStyle = shades[f.shade];
        sky.beginPath();
        sky.moveTo(-f.size, -f.size * 0.3);
        sky.lineTo(-f.size * 0.2, -f.size * 0.6);
        sky.lineTo(f.size, -f.size * 0.1);
        sky.lineTo(f.size * 0.3, f.size * 0.55);
        sky.closePath();
        sky.fill();
        sky.restore();
      }
      frame = flakes.length ? requestAnimationFrame(fall) : 0;
    }

    function crumble(x: number, y: number) {
      if (still()) return;
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 60 + Math.random() * 260;
        flakes.push({
          x: x + Math.cos(a) * 26,
          y: y + Math.sin(a) * 26,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 190,
          turn: a,
          spin: (Math.random() - 0.5) * 16,
          size: 2.5 + Math.random() ** 2 * 9,
          shade: i % 3,
          rest: 0,
        });
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(fall);
      }
    }

    const load = (src: string) =>
      new Promise<HTMLImageElement>((done, fail) => {
        const im = new Image();
        im.onload = () => done(im);
        im.onerror = fail;
        im.src = src;
      });

    resize();
    addEventListener("resize", resize, { signal: stop.signal });

    Promise.all([load("/blocks/bakery/croissant.webp"), load("/blocks/bakery/crumb.webp")])
      .then(([photo, crumb]) => {
        if (stop.signal.aborted) return;
        const buttons = [...root.querySelectorAll("button")];
        const bites = buttons.map((button) => {
          const cv = button.querySelector("canvas") as HTMLCanvasElement;
          const c = cv.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
          const inside = c.createPattern(crumb, "repeat") as CanvasPattern;
          let whole = 0;
          let eaten = 0;
          let busy = false;

          const solid = () => {
            const px = c.getImageData(0, 0, W, H).data;
            const on: [number, number, boolean][] = [];
            for (let y = STEP / 2; y < H; y += STEP)
              for (let x = STEP / 2; x < W; x += STEP)
                on.push([x, y, px[(y * W + x) * 4 + 3] > 120]);
            return on;
          };
          const fresh = () => {
            c.globalCompositeOperation = "source-over";
            c.clearRect(0, 0, W, H);
            c.drawImage(photo, 0, 0, W, H);
            eaten = 0;
          };
          fresh();
          whole = solid().filter((p) => p[2]).length;
          button.dataset.ready = "true";

          return function bite(px: number, py: number) {
            if (busy) return;
            const grid = solid();
            // Teeth start at an edge: go to the nearest bare spot, then a little way in.
            let edge = [0, 0];
            let near = Number.POSITIVE_INFINITY;
            let mouth = [px, py];
            let nearSolid = Number.POSITIVE_INFINITY;
            for (const [x, y, on] of grid) {
              const d = (x - px) ** 2 + (y - py) ** 2;
              if (on && d < nearSolid) {
                nearSolid = d;
                mouth = [x, y];
              }
            }
            for (const [x, y, on] of grid) {
              const d = (x - mouth[0]) ** 2 + (y - mouth[1]) ** 2;
              if (!on && d < near) {
                near = d;
                edge = [x, y];
              }
            }
            const reach = Math.max(1, Math.sqrt(near));
            const r = 128;
            const inward = Math.min(r * 0.35, reach);
            const x = edge[0] + ((mouth[0] - edge[0]) / reach) * inward;
            const y = edge[1] + ((mouth[1] - edge[1]) / reach) * inward;
            const turn = eaten * 1.3 + x * 0.01;

            c.save();
            // The torn face: crust line, then crumb, then the hole itself.
            c.globalCompositeOperation = "source-atop";
            c.fillStyle = shades[0];
            c.fill(bitePath(x + 6, y + 9, r * 1.39, turn + 0.2));
            c.fillStyle = inside;
            const torn = bitePath(x + 5, y + 7, r * 1.33, turn + 0.2);
            c.fill(torn);
            // The crumb falls away from the light towards the hole.
            const depth = c.createRadialGradient(x, y, r * 0.9, x, y, r * 1.42);
            depth.addColorStop(0, shades[0]);
            depth.addColorStop(0.45, "transparent");
            c.globalAlpha = 0.6;
            c.fillStyle = depth;
            c.fill(torn);
            c.globalAlpha = 1;
            c.fillStyle = shades[0];
            c.globalCompositeOperation = "destination-out";
            c.fill(bitePath(x, y, r, turn));
            c.restore();
            eaten++;

            const box = button.getBoundingClientRect();
            const home = root.getBoundingClientRect();
            crumble(
              box.left - home.left + (x / W) * box.width,
              box.top - home.top + (y / H) * box.height,
            );
            const left = solid().filter((p) => p[2]).length / whole;
            const calm = still();
            if (left < 0.4) {
              busy = true;
              const next = () => {
                fresh();
                busy = false;
                if (!calm)
                  cv.animate(
                    [
                      {
                        transform: "translateY(-120%) rotate(-7deg)",
                        easing: "cubic-bezier(.5,0,.9,.6)",
                      },
                      { transform: "none", offset: 0.55, easing: "cubic-bezier(.2,.7,.4,1)" },
                      {
                        transform: "translateY(-5%) rotate(1.5deg)",
                        offset: 0.74,
                        easing: "ease-in",
                      },
                      { transform: "none" },
                    ],
                    { duration: 780 },
                  );
              };
              if (calm) next();
              else
                cv.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(.82)" }], {
                  duration: 260,
                  delay: 180,
                }).finished.then(next, () => {});
            } else if (!calm) {
              const side = x < W / 2 ? -1 : 1;
              cv.animate(
                [
                  { transform: "none" },
                  {
                    transform: `translate(${side * 1.4}%, 1%) rotate(${side * 2.4}deg)`,
                    offset: 0.25,
                  },
                  { transform: `rotate(${side * -0.8}deg)`, offset: 0.6 },
                  { transform: "none" },
                ],
                { duration: 420, easing: "ease-out" },
              );
            }
          };
        });

        buttons.forEach((button, i) => {
          button.addEventListener(
            "click",
            (e) => {
              const b = button.getBoundingClientRect();
              // Enter and Space report no position: nibble along the top instead.
              const keyed = e.detail === 0;
              bites[i](
                keyed ? W * 0.5 : ((e.clientX - b.left) / b.width) * W,
                keyed ? H * 0.2 : ((e.clientY - b.top) / b.height) * H,
              );
            },
            { signal: stop.signal },
          );
        });
        // Somebody could not wait: the middle one loses its first bite by itself.
        const first = setTimeout(() => bites[1](W * 0.68, H * 0.1), 900);
        stop.signal.addEventListener("abort", () => clearTimeout(first));
      })
      .catch(() => {});

    return () => {
      stop.abort();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={s.row} ref={row}>
      {["left", "middle", "right"].map((place, i) => (
        <button key={place} type="button" aria-label={`Take a bite of the ${place} croissant`}>
          <span className={s.floor} />
          {/* Cut out from Unsplash 1691480162735 */}
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/bakery/croissant.webp"
            alt=""
            width={W}
            height={H}
            loading={i ? "lazy" : "eager"}
          />
          <canvas width={W} height={H} />
        </button>
      ))}
      {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas without a tabindex is not focusable */}
      <canvas className={s.flakes} aria-hidden="true" />
    </div>
  );
}
