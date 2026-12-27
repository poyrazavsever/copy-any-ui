import { LENGTH } from "./lido";
import { poseAt } from "./strokes";
import { type Basin, SPARE, Water } from "./water";

/** After this many seconds without a hand on the page the water lies still. */
const PATIENCE = 45;

type Mover = {
  el: HTMLElement;
  body: SVGElement;
  lane: number;
  round: number;
  pace: number;
  way: number;
};

/** Moves the water and everybody in it. Returns how to stop. */
export function runPool(root: HTMLElement, canvas: HTMLCanvasElement) {
  const page = root.parentElement as HTMLElement;
  const basinEl = root.querySelector<HTMLElement>("[data-basin]");
  const friend = root.querySelector<HTMLElement>("[data-friend]");
  const friendBody = friend?.querySelector<SVGElement>("svg");
  const metres = root.querySelector<HTMLElement>("[data-metres]");
  if (!basinEl || !friend || !friendBody || !metres) return () => {};

  const people: Mover[] = [...basinEl.querySelectorAll<HTMLElement>("[data-lane]")].map((el) => ({
    el,
    body: el.querySelector("svg") as SVGElement,
    lane: Number(el.dataset.lane),
    round: Number(el.dataset.at),
    pace: Number(el.dataset.pace),
    way: 0,
  }));

  let water: Water | null = null;
  let live = false;
  let closed = false;
  let frame = 0;
  let before = 0;
  let time = 21;
  let flow = 1;
  let quiet = 0;
  let steps = 0;
  let box = { left: 0, top: 0, width: 0, height: 0 };
  let tall = 0;
  let lane = 0;
  let size = 0;
  let body = 0;
  let ends: [number, number] = [0, 0];
  let night: [number, number] = [0, 0];
  const mate = { y: -1, speed: 0, way: 1, turn: 1, beat: 0 };
  let touch: { x: number; y: number } | null = null;

  const scrolled = () => -page.getBoundingClientRect().top;

  const measure = () => {
    const origin = page.getBoundingClientRect();
    const b = basinEl.getBoundingClientRect();
    box = { left: b.left - origin.left, top: b.top - origin.top, width: b.width, height: b.height };
    tall = origin.height;
    const first = people[0].el;
    size = first.offsetWidth;
    body = first.offsetHeight;
    lane = Number.parseFloat(getComputedStyle(friend).width);
    const decks = [...page.querySelectorAll<HTMLElement>("[data-deck]")].map((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left - origin.left, top: r.top - origin.top, bottom: r.bottom - origin.top };
    });
    const walls = decks.filter((d) => d.left <= 1);
    ends = [walls[0]?.bottom ?? 0, walls.at(-1)?.top ?? tall];
    const cold = page.querySelector("[data-winter]")?.getBoundingClientRect();
    night = cold ? [cold.top - origin.top, cold.bottom - origin.top] : [tall * 2, tall * 2];
    const basin: Basin = {
      square: Math.max(256, Math.min(672, origin.width * 0.3111)),
      width: origin.width,
      page: tall,
      ropes: [...root.querySelectorAll<HTMLElement>("[data-rope]")].map((el) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - origin.left + r.width / 2,
          top: r.top - origin.top,
          bottom: r.bottom - origin.top,
          radius: r.width / 2,
        };
      }),
      winter: night,
      waterAt: (y) => {
        let reach = origin.width;
        for (const d of decks) if (y > d.top && y < d.bottom) reach = Math.min(reach, d.left);
        return reach;
      },
    };
    water?.fill(basin);
  };

  const words = () => {
    const origin = page.getBoundingClientRect();
    const near = [...page.querySelectorAll<HTMLElement>("[data-floor]")].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.bottom > -SPARE && r.top < innerHeight + SPARE;
    });
    water?.write(near, origin);
  };

  const swim = (dt: number) => {
    const rings = water?.ripples;
    const top = scrolled();
    for (const p of people) {
      // Their speeds stand in the same relation as their times.
      p.round +=
        (p.pace * 88 * (0.6 + 0.4 * (size / 74)) * dt) / Math.max(1, box.height * 2 - body * 1.68);
      p.round %= 1;
      const loop = box.height * 2 - body * 1.68;
      const at = poseAt(p.round * loop, box.height, body);
      const x = ((p.lane + at.x) * box.width) / 3;
      const seen = box.top + at.y > top - 200 && box.top + at.y < top + innerHeight + 200;
      if (!seen) continue;
      p.el.style.transform = `translate3d(${(x - size / 2).toFixed(1)}px, ${(at.y - body * 0.41).toFixed(1)}px, 0)`;
      const flip = -Math.sign(at.way || 1) * Math.max(0.34, Math.abs(at.way));
      p.body.style.transform = `rotate(${(-at.lean * at.way).toFixed(3)}rad) scaleY(${flip.toFixed(3)})`;
      p.el.toggleAttribute("data-glide", at.glide);
      if (!rings || p.el.dataset.out !== undefined) continue;
      const [px, py] = [box.left + x, box.top + at.y];
      const turning = Math.abs(at.way) < 0.9;
      if (turning) rings.push(px, py, size * 0.55, -0.9 * dt * 60 * 0.055);
      else {
        // The head pushes a little hill along, and the hands drop in left and right.
        rings.push(px, py + at.way * body * 0.24, size * 0.3, 0.014 * dt * 60);
        rings.push(px, py - at.way * body * 0.36, size * 0.26, -0.012 * dt * 60);
        if (!at.glide && Math.random() < dt * 3.2)
          rings.push(px + (Math.random() - 0.5) * size, py + at.way * body * 0.4, size * 0.2, 0.09);
      }
    }
  };

  const follow = (dt: number) => {
    const top = scrolled();
    const [first, last] = [ends[0] + body * 0.42, ends[1] - body * 0.42];
    const goal = Math.min(last, Math.max(first, top + innerHeight * 0.56));
    if (mate.y < 0) mate.y = goal;
    // Too far behind to catch up: they come into the picture from the edge.
    const edge = innerHeight * 0.75;
    if (Math.abs(goal - mate.y) > edge * 1.6) mate.y = goal - Math.sign(goal - mate.y) * edge;
    const want = Math.max(-1500, Math.min(1500, (goal - mate.y) * 2.6));
    mate.speed += (want - mate.speed) * Math.min(1, dt * 4);
    mate.y += mate.speed * dt;
    const pull = Math.abs(mate.speed);
    if (pull > 26) mate.way = Math.sign(mate.speed);
    // At rest they turn towards the rest of the pool.
    else if (goal === last) mate.way = -1;
    else if (goal === first) mate.way = 1;
    mate.turn += Math.max(-dt * 4.5, Math.min(dt * 4.5, mate.way - mate.turn));
    const flip = -Math.sign(mate.turn || 1) * Math.max(0.34, Math.abs(mate.turn));
    const x = lane * 0.46;
    friend.toggleAttribute("data-night", mate.y > night[0] - 160 && mate.y < night[1] + 20);
    friend.style.transform = `translate3d(0, ${mate.y.toFixed(1)}px, 0)`;
    friendBody.style.transform = `scaleY(${flip.toFixed(3)})`;
    const beat = pull > 500 ? 0.55 : pull > 120 ? 0.9 : pull > 26 ? 1.4 : 2.6;
    if (beat !== mate.beat) {
      mate.beat = beat;
      friend.style.setProperty("--beat", `${beat}s`);
    }
    const share = (mate.y - first) / Math.max(1, last - first);
    const text = `${Math.round(Math.min(1, Math.max(0, share)) * LENGTH)} m`;
    if (metres.textContent !== text) metres.textContent = text;
    const rings = water?.ripples;
    if (!rings) return;
    const strong = Math.min(1, pull / 420);
    rings.push(x, mate.y + mate.way * body * 0.2, size * 0.32, (0.008 + 0.09 * strong) * dt * 60);
    if (Math.random() < dt * (2 + strong * 9))
      rings.push(x + (Math.random() - 0.5) * size, mate.y, size * 0.2, 0.05 + 0.2 * strong);
  };

  const tick = (now: number) => {
    frame = 0;
    if (closed || document.hidden) return;
    const gap = before ? now - before : 16;
    before = now;
    const dt = Math.min(0.05, gap / 1000);
    quiet += dt;
    flow = Math.max(0, Math.min(1, flow + (quiet > PATIENCE ? -dt / 2.5 : dt * 2)));
    time += dt * flow;
    swim(dt * flow);
    follow(dt * flow);
    if (water && live) {
      const rings = water.ripples;
      if (rings) {
        rings.look(scrolled() - SPARE);
        steps = Math.min(4, steps + dt * 90);
        for (; steps >= 1; steps--) rings.step();
      }
      words();
      water.draw(scrolled(), time);
      if (!water.pace(gap)) {
        water.close();
        water = null;
        root.removeAttribute("data-live");
      }
    }
    if (flow > 0) frame = requestAnimationFrame(tick);
    else root.setAttribute("data-rest", "");
  };

  const wake = () => {
    quiet = 0;
    if (frame || closed || document.hidden) return;
    before = 0;
    root.removeAttribute("data-rest");
    frame = requestAnimationFrame(tick);
  };

  const move = (e: PointerEvent) => {
    wake();
    const origin = page.getBoundingClientRect();
    const [x, y] = [e.clientX - origin.left, e.clientY - origin.top];
    const rings = water?.ripples;
    const on = e.target instanceof Element && e.target.closest("[data-deck]");
    if (rings && !on) {
      const last = touch ?? { x, y };
      const far = Math.hypot(x - last.x, y - last.y);
      const drops = Math.min(14, Math.ceil(far / 12));
      for (let i = 1; i <= drops; i++)
        rings.push(
          last.x + ((x - last.x) * i) / drops,
          last.y + ((y - last.y) * i) / drops,
          20,
          Math.min(0.16, 0.03 + far * 0.0026),
        );
    }
    touch = { x, y };
  };
  const press = (e: PointerEvent) => {
    move(e);
    if (e.target instanceof Element && e.target.closest("[data-deck]")) return;
    if (touch) water?.ripples?.push(touch.x, touch.y, 36, -2.1);
  };
  const lost = (e: Event) => {
    e.preventDefault();
    live = false;
    water = null;
    root.removeAttribute("data-live");
  };

  try {
    water = new Water(canvas);
  } catch {
    water = null;
  }
  measure();
  root.setAttribute("data-moving", "");
  const size0 = new ResizeObserver(() => {
    measure();
    wake();
  });
  size0.observe(page);
  addEventListener("resize", measure);
  addEventListener("scroll", wake, { passive: true });
  addEventListener("keydown", wake);
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerdown", press, { passive: true });
  document.addEventListener("visibilitychange", wake);
  canvas.addEventListener("webglcontextlost", lost);
  wake();

  Promise.all([water?.ready(), document.fonts.ready]).then(([ok]) => {
    if (closed || !water || !ok) return;
    measure();
    live = true;
    words();
    water.draw(scrolled(), time);
    root.setAttribute("data-live", "");
  });

  return () => {
    closed = true;
    cancelAnimationFrame(frame);
    size0.disconnect();
    removeEventListener("resize", measure);
    removeEventListener("scroll", wake);
    removeEventListener("keydown", wake);
    removeEventListener("pointermove", move);
    removeEventListener("pointerdown", press);
    document.removeEventListener("visibilitychange", wake);
    canvas.removeEventListener("webglcontextlost", lost);
    root.removeAttribute("data-live");
    root.removeAttribute("data-moving");
    water?.close();
  };
}
