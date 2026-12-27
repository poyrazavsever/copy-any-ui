import { type Cloth, DT, makeCloth } from "./cloth";
import { type GarmentId, garments } from "./garments";
import { makeLoom } from "./loom";

/* Brings wind, pointer and pegs to the cloths, and lets the words follow them a little. */

export type Yard = ReturnType<typeof makeYard>;

/** Seconds without anybody near until the wind drops and everything rests. */
const REST = 22;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function makeYard(root: HTMLElement, yard: HTMLElement) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const boxes = [...yard.querySelectorAll<HTMLElement>("[data-garment]")];
  const words = boxes.map((b) => b.querySelector<HTMLElement>("[data-words]"));
  const pegs = boxes.map((b) => [...b.querySelectorAll<HTMLElement>("[data-peg]")]);
  const cloths: Cloth[] = boxes.map((b, i) =>
    makeCloth(garments[b.dataset.garment as GarmentId], i),
  );
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const style = getComputedStyle(root);
  const tone = (name: string) => style.getPropertyValue(name).trim();
  const loom = makeLoom(canvas, cloths, tone, [0.66, 0.72, 0.88]);
  if (!loom) return null;

  let spots = cloths.map(() => ({ x: 0, y: 0, scale: 1 }));
  let [wide, high] = [1, 1];
  let origin = { x: 0, y: 0 };
  let frame = 0;
  let last = 0;
  let rest = 0;
  let time = 4;
  let wind = 1;
  let idle = 0;
  let near = true;
  let gone = false;
  /** 0 hangs on both pegs, 1 on one, and softly in between. */
  const loosely = cloths.map(() => 0);

  const paint = () => {
    loom.draw(spots, wide, high);
    cloths.forEach((c, i) => {
      const { x, y, turn, bent } = c.lie();
      const loose = c.pegs.some((p) => p.on < 1);
      /* In the wind the words move half as much as the cloth; off its peg they bend with it. */
      loosely[i] += ((loose ? 1 : 0) - loosely[i]) * 0.12;
      const l = loosely[i];
      const by = 0.6 + 0.4 * l;
      const [cos, sin] = [Math.cos(turn * by), Math.sin(turn * by)];
      const m = [cos, sin, -sin, cos].map((v, k) => (v + (bent[k] - v) * l).toFixed(4));
      const el = words[i];
      const k = spots[i].scale * by;
      if (el)
        el.style.transform = `matrix(${m.join()}, ${(x * k).toFixed(2)}, ${(y * k).toFixed(2)})`;
    });
  };

  const settle = (steps: number) => {
    for (let i = 0; i < steps; i++) {
      for (const c of cloths) c.step(time, wind);
      if (wind) time += DT;
    }
  };

  const loop = (at: number) => {
    frame = 0;
    if (gone || !near || document.hidden || calm.matches) {
      last = 0;
      return;
    }
    const gap = last ? Math.min(0.05, (at - last) / 1000) : DT;
    last = at;
    idle += gap;
    wind = clamp((REST - idle) / 4, 0, 1);
    rest += gap;
    while (rest >= DT) {
      time += DT;
      for (const c of cloths) c.step(time, wind);
      rest -= DT;
    }
    paint();
    if (idle < REST + 5) frame = requestAnimationFrame(loop);
    else last = 0;
  };
  const wake = () => {
    idle = 0;
    if (calm.matches) {
      /* No movement: straight to where the cloth comes to rest. */
      settle(420);
      paint();
    } else if (!frame && !gone) frame = requestAnimationFrame(loop);
  };

  const fit = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    [wide, high] = [r.width, r.height];
    const scale = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(wide * scale);
    canvas.height = Math.round(high * scale);
    origin = { x: r.left, y: r.top };
    spots = boxes.map((b, i) => {
      const q = b.getBoundingClientRect();
      return { x: q.left - r.left, y: q.top - r.top, scale: q.width / cloths[i].g.w };
    });
    paint();
  };

  const local = (e: PointerEvent, i: number) => {
    const r = canvas.getBoundingClientRect();
    origin = { x: r.left, y: r.top };
    return {
      x: (e.clientX - origin.x - spots[i].x) / spots[i].scale,
      y: (e.clientY - origin.y - spots[i].y) / spots[i].scale,
    };
  };

  let before: { x: number; y: number; t: number } | null = null;
  let grabbed = -1;
  const move = (e: PointerEvent) => {
    if (calm.matches) return;
    if (grabbed >= 0) {
      const p = local(e, grabbed);
      const { held, g } = cloths[grabbed];
      held.x = clamp(p.x, -60, g.w + 60);
      held.y = clamp(p.y, 0, g.h + 50);
    } else if (before) {
      const t = Math.max(0.008, (e.timeStamp - before.t) / 1000);
      const [vx, vy] = [(e.clientX - before.x) / t, (e.clientY - before.y) / t];
      if (t < 0.12)
        cloths.forEach((c, i) => {
          const p = local(e, i);
          if (p.x > -80 && p.x < c.g.w + 80 && p.y > -40 && p.y < c.g.h + 80)
            c.brush(p.x, p.y, clamp(vx, -900, 900), clamp(vy, -900, 900));
        });
    }
    before = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    wake();
  };
  const down = (e: PointerEvent) => {
    if (calm.matches || e.button || (e.target as Element).closest("a, button")) return;
    if (e.pointerType !== "mouse") return;
    cloths.forEach((c, i) => {
      const p = local(e, i);
      const n = c.nearest(p.x, p.y);
      if (n.far < 24 && grabbed < 0) {
        grabbed = i;
        Object.assign(c.held, { node: n.node, ...p });
        e.preventDefault();
      }
    });
  };
  const up = () => {
    if (grabbed >= 0) cloths[grabbed].held.node = -1;
    grabbed = -1;
  };

  root.addEventListener("pointermove", move);
  root.addEventListener("pointerdown", down);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
  const seen = new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    if (near) wake();
  });
  seen.observe(yard);
  const sized = new ResizeObserver(fit);
  sized.observe(root);
  const back = () => {
    if (!document.hidden && !calm.matches) wake();
  };
  document.addEventListener("visibilitychange", back);
  calm.addEventListener("change", wake);

  if (calm.matches) wind = 0;
  settle(calm.matches ? 700 : 200);
  yard.prepend(canvas);
  fit();
  root.dataset.live = "";

  return {
    /** Takes a peg off the line or puts it back. */
    peg(i: number, side: number, on: boolean) {
      if (calm.matches) wind = 0;
      if (on) cloths[i].peg(side);
      else cloths[i].unpeg(side);
      wake();
    },
    pegs,
    end() {
      gone = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      document.removeEventListener("visibilitychange", back);
      calm.removeEventListener("change", wake);
      delete root.dataset.live;
      for (const el of words) if (el) el.style.transform = "";
      loom.end();
      canvas.remove();
    },
  };
}
