import { duskAt, type House, type Scene, stampAll, sunAt, type View } from "./light";
import { CELL, COLS, cellOf, lampOf, type Painted, SPAN } from "./paint";
import { GROUND, lanterns, rooms, seats } from "./plan";

/*
 * The same house without a graphics card: the painting, with the light laid over it as a second,
 * coarse picture that is multiplied in. Lamps fill the room they hang in; nothing throws a shadow.
 * It is also what stands on the page while the real light is being prepared.
 */

/** Light needs few pixels: this many for a metre. */
const FINE = 12;

export function flatHouse(canvas: HTMLCanvasElement, painted: Painted): House | null {
  const c = canvas.getContext("2d", { alpha: false });
  const base = document.createElement("canvas");
  const b = base.getContext("2d", { alpha: false });
  const light = document.createElement("canvas");
  light.width = GROUND.w * FINE;
  light.height = GROUND.h * FINE;
  const l = light.getContext("2d", { alpha: false });
  if (!c || !b || !l) return null;
  const bulbs = [
    ...seats.map((q) => ({ ...lampOf(q), power: q.round ? 1.1 : 0.9 })),
    ...lanterns.map((q) => ({ ...q, power: q.power * 0.9 })),
  ].map((q) => ({
    ...q,
    room: rooms.find(([x, y, w, h]) => q.x > x && q.x < x + w && q.y > y && q.y < y + h),
  }));
  let ratio = 1;
  let held = "";

  const look = (on: CanvasRenderingContext2D, { a, b: by, c: cx, d, e, f }: View) =>
    on.setTransform(a * ratio, by * ratio, cx * ratio, d * ratio, e * ratio, f * ratio);

  /** Adds one pool of light; `r` in metres. */
  const pool = (
    on: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    stops: [number, number][],
    tint: string,
  ) => {
    const g = on.createRadialGradient(x, y, 0, x, y, r);
    for (const [at, a] of stops) g.addColorStop(at, `rgba(${tint},${a.toFixed(3)})`);
    on.fillStyle = g;
    on.fillRect(x - r, y - r, r * 2, r * 2);
  };

  const shine = ({ hour, lamps }: Scene, levels: number[]) => {
    const { day, power, low } = sunAt(hour);
    const mix = (night: number, noon: number, late: number) =>
      Math.round(night + (noon + (late - noon) * low * power - night) * day);
    l.setTransform(1, 0, 0, 1, 0, 0);
    l.globalCompositeOperation = "source-over";
    l.fillStyle = `rgb(${mix(74, 236, 250)},${mix(102, 238, 214)},${mix(116, 226, 172)})`;
    l.fillRect(0, 0, light.width, light.height);
    l.setTransform(FINE, 0, 0, FINE, -GROUND.x * FINE, -GROUND.y * FINE);
    // The garden stays in the background, whatever the hour.
    l.globalCompositeOperation = "multiply";
    const dim = Math.round(255 - 95 * day);
    l.fillStyle = `rgb(${dim},${dim},${dim})`;
    l.beginPath();
    l.rect(GROUND.x, GROUND.y, GROUND.w, GROUND.h);
    l.rect(-0.42, -0.42, 20.84, 13.44);
    l.fill("evenodd");
    l.globalCompositeOperation = "lighter";
    bulbs.forEach((bulb, i) => {
      const level = levels[i] * bulb.power;
      if (level < 0.01) return;
      l.save();
      if (bulb.room) {
        l.beginPath();
        l.rect(...bulb.room);
        l.clip();
      }
      pool(
        l,
        bulb.x,
        bulb.y,
        i < lamps.length ? 4.2 : 3.6,
        [
          [0, 0.78 * level],
          [0.22, 0.6 * level],
          [0.55, 0.22 * level],
          [1, 0],
        ],
        "255,205,138",
      );
      l.restore();
    });
  };

  return {
    size(w, h, sharp) {
      // A processor does all the work here, so no more pixels than needed.
      ratio = Math.min(1.5, sharp);
      canvas.width = base.width = Math.round(w * ratio);
      canvas.height = base.height = Math.round(h * ratio);
      held = "";
    },
    draw(scene) {
      const { view, hour, lamps } = scene;
      const key = Object.values(view).join();
      if (key !== held) {
        held = key;
        look(b, view);
        b.imageSmoothingQuality = "high";
        b.drawImage(painted.top, GROUND.x, GROUND.y, GROUND.w, GROUND.h);
      }
      const dusk = duskAt(hour);
      const levels = [...lamps, ...lanterns.map(() => dusk)];
      shine(scene, levels);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = 1;
      c.drawImage(base, 0, 0);
      look(c, view);
      stampAll(scene, (name, x, y, face, size = 1, alpha = 1) => {
        const i = cellOf(name);
        c.save();
        c.globalAlpha = alpha;
        c.translate(x, y);
        c.rotate((face * Math.PI) / 180);
        c.scale(size, size);
        c.drawImage(
          painted.cast,
          (i % COLS) * CELL,
          Math.floor(i / COLS) * CELL,
          CELL,
          CELL,
          -SPAN / 2,
          -SPAN / 2,
          SPAN,
          SPAN,
        );
        c.restore();
      });
      c.globalCompositeOperation = "multiply";
      c.drawImage(light, GROUND.x, GROUND.y, GROUND.w, GROUND.h);
      c.globalCompositeOperation = "lighter";
      const strong = 1 - 0.6 * sunAt(hour).day;
      bulbs.forEach((bulb, i) => {
        if (levels[i] < 0.01) return;
        const big = i < seats.length && seats[i].round ? 1.5 : 1;
        pool(
          c,
          bulb.x,
          bulb.y,
          0.62 * big,
          [
            [0, levels[i] * strong],
            [0.18, 0.9 * levels[i] * strong],
            [0.27, 0.34 * levels[i] * strong],
            [1, 0],
          ],
          "255,214,150",
        );
      });
      c.globalCompositeOperation = "source-over";
    },
  };
}
