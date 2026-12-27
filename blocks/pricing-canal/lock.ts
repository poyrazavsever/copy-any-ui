/**
 * The working part of the flight. Every pound of water is a level plus a row of small waves; gates
 * only open when the water on both sides is equal, and water only moves while the gates are shut.
 * Each frame asks "what is the next thing to do from here", so a new target may come at any moment.
 *
 * Two layouts share it. Wide: three chambers side by side, the boat's own chamber fills or drains.
 * Tall (phones): three pounds above each other beside one shaft, and the shaft fills or drains.
 */

const N = 36;
const DT = 1 / 120;

type Body = {
  el: HTMLElement;
  paths: SVGPathElement[];
  x0: number;
  x1: number;
  rest: number;
  y: number;
  speed: number;
  h: Float32Array;
  v: Float32Array;
};

type Gate = {
  el: HTMLElement;
  paddle: HTMLElement;
  x: number;
  spout: number;
  open: number;
  jet: number;
  into: number;
  dir: number;
};

type Bubble = { el: SVGCircleElement; x: number; y: number; vx: number; r: number; top: Body };

export type Lock = {
  /** `follow` brings the plan on screen when it is above or below it. */
  sail: (plan: number, f: number, follow: boolean) => void;
  /** Which plan, and how far along it, lies under a point of the page. */
  read: (clientX: number, clientY: number) => { plan: number; f: number };
  stir: (clientX: number, clientY: number) => void;
  stop: () => void;
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function makeLock(stage: HTMLElement, start: { plan: number; f: number }): Lock {
  const lis = [...stage.querySelectorAll<HTMLElement>("[data-pound]")];
  const shaftEl = stage.querySelector<HTMLElement>("[data-shaft]") as HTMLElement;
  const boatEl = stage.querySelector<HTMLElement>("[data-boat]") as HTMLElement;
  const spray = stage.querySelector<SVGSVGElement>("[data-spray]") as SVGSVGElement;
  const jets = [...spray.querySelectorAll("path")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  let tall = false;
  let bodies: Body[] = [];
  let gates: Gate[] = [];
  let bubbles: Bubble[] = [];
  let W = 0;
  let pad = 20;
  let frame = 0;
  let last = 0;
  let seen = true;
  let quiet = 0;
  let stirred = Number.NaN;

  const goal = { ...start };
  const boat = { c: start.plan, x: 0, vx: 0, y: 0, vy: 0, tilt: 0, vt: 0, w: 1, draft: 1 };

  const water = (host: HTMLElement, x0: number, x1: number): Body => {
    const el = host.querySelector<HTMLElement>("[data-water]") as HTMLElement;
    return {
      el,
      paths: [...el.querySelectorAll("path")],
      x0,
      x1,
      rest: host.offsetTop + el.offsetTop,
      y: 0,
      speed: 0,
      h: new Float32Array(N),
      v: new Float32Array(N),
    };
  };

  /** Where the boat lies when it is at rest in plan k, f of the way along. */
  const berth = (k: number, f: number) => {
    const b = bodies[k];
    const room = Math.max(0, b.x1 - b.x0 - 2 * pad - boat.w);
    return b.x0 + pad + room * (tall ? 1 - f : f);
  };

  const measure = () => {
    tall = getComputedStyle(stage).getPropertyValue("--tall").trim() === "1";
    W = stage.offsetWidth;
    boat.w = boatEl.offsetWidth;
    // The waterline of the drawing: 78 of its 112 units.
    boat.draft = (boatEl.offsetHeight * 78) / 112;
    const gateEls = [...stage.querySelectorAll<HTMLElement>("[data-gate]")];
    gates = gateEls.map((el) => {
      const paddle = el.querySelector<HTMLElement>("i i") as HTMLElement;
      return {
        el,
        paddle,
        x: el.offsetLeft,
        spout: el.offsetTop + paddle.offsetTop + paddle.offsetHeight / 2,
        open: 0,
        jet: 0,
        into: 0,
        dir: -1,
      };
    });
    if (tall) {
      const x = shaftEl.offsetLeft;
      bodies = [...lis.map((li) => water(li, 0, x)), water(shaftEl, x, W)];
      pad = 10;
    } else {
      bodies = lis.map((li, i) =>
        water(li, gates[i].x, i < 2 ? gates[i + 1].x : li.offsetLeft + li.offsetWidth),
      );
      pad = clamp(W * 0.018, 12, 34);
    }
  };

  /** The gate to pass next, and the water behind it. */
  const route = () => {
    const { c } = boat;
    const t = goal.plan;
    if (c === t) return null;
    if (!tall) return t > c ? { gate: c + 1, other: c + 1 } : { gate: c, other: c - 1 };
    return c === 3 ? { gate: t, other: t } : { gate: c, other: 3 };
  };

  const sides = (i: number) => (tall ? [i, 3] : [i - 1, i]);
  const blocked = (g: Gate) => boat.x < g.x + 8 && boat.x + boat.w > g.x - 8;

  const surface = (x: number) => {
    const b = bodies[boat.c];
    if (x < b.x0 || x > b.x1) return b.y;
    const u = ((x - b.x0) / (b.x1 - b.x0)) * (N - 1);
    const i = Math.min(N - 2, Math.floor(u));
    return b.y - (b.h[i] + (b.h[i + 1] - b.h[i]) * (u - i));
  };

  const push = (b: Body, x: number, force: number, spread = 2) => {
    const mid = ((x - b.x0) / (b.x1 - b.x0)) * (N - 1);
    for (let i = Math.max(0, Math.ceil(mid - spread)); i <= Math.min(N - 1, mid + spread); i++)
      b.v[i] += force * (1 - Math.abs(i - mid) / (spread + 1));
  };

  const bubble = (b: Body, x: number, y: number, dir: number) => {
    if (bubbles.length > 13) return;
    const el = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    spray.append(el);
    bubbles.push({
      el,
      x,
      y,
      vx: dir * (30 + Math.random() * 90),
      r: 2 + Math.random() * 4,
      top: b,
    });
  };

  const step = () => {
    const next = route();
    const { c } = boat;

    // Gates.
    const shut = (k: number) => gates.every((g, i) => !sides(i).includes(k) || g.open < 0.04);
    let busy = false;
    gates.forEach((g, i) => {
      const [a, b] = sides(i);
      const level = a < 0 ? bodies[b].rest : bodies[a].y;
      const equal = Math.abs(level - bodies[b].y) < 0.8;
      const wanted = next ? next.gate === i : tall ? i === c : i === 0 && c === 0;
      const inTheWay = g.open > 0.5 && blocked(g);
      const to = (wanted && equal) || inTheWay ? 1 : 0;
      if (g.open !== to) busy = true;
      g.open = clamp(g.open + Math.sign(to - g.open) * DT * 2.7, 0, 1);
      g.jet *= 0.96;
    });

    // Levels. The sluice runs with the root of the difference, as water does.
    bodies.forEach((b, k) => {
      let to = b.rest;
      if (tall && k === 3) to = bodies[c === 3 ? goal.plan : c].rest;
      else if (!tall && k === c && next) to = bodies[next.other].rest;
      const gap = to - b.y;
      const free = shut(k);
      const hurry = !tall && k !== c ? 0.8 : 1;
      const want =
        free && Math.abs(gap) > 0.05
          ? Math.sign(gap) * hurry * Math.max(16, 19 * Math.sqrt(Math.abs(gap)))
          : 0;
      b.speed += (want - b.speed) * (Math.abs(want) < Math.abs(b.speed) ? 0.2 : 0.035);
      const move = b.speed * DT;
      if (Math.abs(gap) <= Math.abs(move) || Math.abs(gap) < 0.05) {
        if (free) b.y = to;
        b.speed = 0;
      } else if (free) {
        b.y += move;
        busy = true;
      }

      const s = clamp(Math.abs(b.speed) / 170, 0, 1);
      if (s > 0.03) {
        const rises = b.speed < 0;
        // Which gate lets the water through, and on which side it comes out.
        const i = tall ? (c === 3 ? goal.plan : c) : rises ? k + 1 : k;
        const g = gates[i];
        const into = tall ? (rises ? 3 : i) : rises ? k : k - 1;
        if (g && into >= 0) {
          g.jet = Math.max(g.jet, s);
          g.into = into;
          g.dir = tall && rises ? 1 : -1;
        }
      }
    });

    // Falling water stirs what it lands in.
    for (const g of gates) {
      if (g.jet < 0.05) continue;
      const b = bodies[g.into];
      const drop = Math.max(0, b.y - g.spout);
      const x = g.x + g.dir * (14 + Math.sqrt(drop) * 5);
      push(b, x, (Math.random() - 0.42) * 42 * g.jet, 2);
      if (Math.random() < 0.09 * g.jet)
        bubble(b, x, Math.max(b.y + 10, Math.min(g.spout, b.y + 34)), g.dir);
    }

    // Boat, along.
    let to = berth(goal.plan, goal.f);
    if (next) {
      const g = gates[next.gate];
      const here = bodies[c];
      if (g.open > 0.85) {
        if (next.other === goal.plan) to = berth(goal.plan, goal.f);
        else if (tall) to = berth(3, 0.5);
        else to = berth(next.other, goal.plan > c ? 1 : 0);
      } else if (tall && c === 3) to = berth(3, 0.5);
      else to = g.x > (here.x0 + here.x1) / 2 ? here.x1 - pad - boat.w : Math.max(here.x0 + pad, 0);
    }
    const w = tall ? 6.6 : 5.6;
    boat.vx += (w * w * (to - boat.x) - 2 * w * boat.vx) * DT;
    boat.vx = clamp(boat.vx, -W * 0.5, W * 0.5);
    boat.x += boat.vx * DT;
    if (Math.abs(to - boat.x) + Math.abs(boat.vx) > 0.4) busy = true;
    const mid = boat.x + boat.w / 2;
    if (next) {
      const g = gates[next.gate];
      const o = bodies[next.other];
      if (g.open > 0.5 && mid > o.x0 && mid < o.x1) boat.c = next.other;
    }

    // Boat, on the water: bow and stern each ride their own bit of surface.
    const a = surface(boat.x + boat.w * 0.12);
    const m = surface(mid);
    const z = surface(boat.x + boat.w * 0.88);
    const float = (a + m + z) / 3;
    boat.vy += (170 * (float - boat.y) - 11 * boat.vy) * DT;
    boat.y += boat.vy * DT;
    const lean = clamp(Math.atan2(z - a, boat.w * 0.76) * 38 - boat.vx * 0.0045, -3.2, 3.2);
    boat.vt += (90 * (lean - boat.tilt) - 9 * boat.vt) * DT;
    boat.tilt += boat.vt * DT;
    const here = bodies[boat.c];
    const wake = boat.vx * 0.012;
    push(here, boat.x + (boat.vx > 0 ? boat.w : 0), Math.abs(wake), 1.5);
    push(here, boat.x + (boat.vx > 0 ? 0 : boat.w), -Math.abs(wake), 1.5);

    // Waves.
    let stir = 0;
    for (const b of bodies) {
      let sum = 0;
      for (let i = 0; i < N; i++) {
        const l = b.h[i ? i - 1 : 0];
        const r = b.h[i < N - 1 ? i + 1 : N - 1];
        b.v[i] += (1500 * (l + r - 2 * b.h[i]) - 1.5 * b.v[i] - 4 * b.h[i]) * DT;
      }
      for (let i = 0; i < N; i++) {
        b.h[i] = clamp(b.h[i] + b.v[i] * DT, -13, 13);
        sum += b.h[i];
      }
      for (let i = 0; i < N; i++) {
        b.h[i] -= sum / N;
        stir = Math.max(stir, Math.abs(b.h[i]), Math.abs(b.v[i]) * 0.06);
      }
    }
    // Through an open gate the two surfaces are one.
    gates.forEach((g, i) => {
      const [p, q] = sides(i);
      if (p < 0 || g.open < 0.6) return;
      const [A, B] = [bodies[p], bodies[q]];
      const h = (A.h[N - 1] + B.h[0]) / 2;
      A.h[N - 1] = h;
      B.h[0] = h;
    });

    for (const b of bubbles) {
      b.x += b.vx * DT;
      b.vx *= 0.985;
      b.y -= 46 * DT;
    }
    bubbles = bubbles.filter((b) => {
      const alive = b.y > b.top.y + 2;
      if (!alive) b.el.remove();
      return alive;
    });

    if (busy || stir > 0.12 || bubbles.length || Math.abs(boat.vy) > 0.6) quiet = 0;
    else quiet += DT;
  };

  const paint = () => {
    for (const b of bodies) {
      b.el.style.transform = `translate3d(0,${(b.y - b.rest).toFixed(2)}px,0)`;
      const at = (i: number) => (30 - b.h[i]).toFixed(2);
      const dx = 100 / (N - 1);
      let d = `M0 ${at(0)}`;
      for (let i = 1; i < N - 1; i++) {
        const y = (30 - (b.h[i] + b.h[i + 1]) / 2).toFixed(2);
        d += `Q${(i * dx).toFixed(2)} ${at(i)} ${((i + 0.5) * dx).toFixed(2)} ${y}`;
      }
      d += `L100 ${at(N - 1)}`;
      b.paths[0].setAttribute("d", `${d}V60H0Z`);
      b.paths[1].setAttribute("d", d);
    }
    gates.forEach((g, i) => {
      const e = g.open * g.open * (3 - 2 * g.open);
      g.el.style.setProperty("--open", e.toFixed(3));
      g.el.style.setProperty("--lift", clamp(g.jet * 1.6, 0, 1).toFixed(3));
      const jet = jets[i];
      const b = bodies[g.into];
      const drop = b ? b.y - g.spout : 0;
      if (g.jet < 0.05 || drop < 3) {
        jet.setAttribute("d", "");
        return;
      }
      const x = g.x + g.dir * 6;
      const reach = g.dir * (8 + Math.sqrt(drop) * 5);
      jet.setAttribute(
        "d",
        `M${x} ${g.spout}Q${x + reach * 0.8} ${g.spout} ${x + reach} ${b.y + 3}`,
      );
      jet.style.strokeWidth = `${(13 * Math.sqrt(g.jet)).toFixed(1)}`;
    });
    for (const b of bubbles) {
      b.el.setAttribute("cx", b.x.toFixed(1));
      b.el.setAttribute("cy", b.y.toFixed(1));
      b.el.setAttribute("r", b.r.toFixed(1));
    }
    boatEl.style.transform = `translate3d(${boat.x.toFixed(2)}px,${(boat.y - boat.draft).toFixed(2)}px,0) rotate(${boat.tilt.toFixed(3)}deg)`;
    stage.dataset.pound = String(boat.c);
  };

  /** Straight to the end of the story. */
  const settle = () => {
    boat.c = goal.plan;
    boat.x = berth(goal.plan, goal.f);
    boat.y = bodies[goal.plan].rest;
    boat.vx = boat.vy = boat.vt = boat.tilt = 0;
    bodies.forEach((b, k) => {
      b.y = k === 3 ? bodies[goal.plan].rest : b.rest;
      b.speed = 0;
      b.h.fill(0);
      b.v.fill(0);
    });
    gates.forEach((g, i) => {
      g.open = (tall ? i === goal.plan : i === 0 && goal.plan === 0) ? 1 : 0;
      g.jet = 0;
    });
    for (const b of bubbles) b.el.remove();
    bubbles = [];
    paint();
  };

  let owed = 0;
  const run = (now: number) => {
    owed = Math.min(owed + Math.max(0, now - last) / 1000, 0.05);
    last = now;
    while (owed >= DT) {
      step();
      owed -= DT;
    }
    paint();
    frame = quiet > 0.4 ? 0 : requestAnimationFrame(run);
  };

  const wake = () => {
    if (calm.matches || !seen) {
      cancelAnimationFrame(frame);
      frame = 0;
      settle();
      return;
    }
    quiet = 0;
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(run);
  };

  const fit = () => {
    if (stage.offsetWidth === W && bodies.length) return;
    measure();
    stage.dataset.live = "";
    settle();
  };
  const ro = new ResizeObserver(fit);
  ro.observe(stage);
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (!seen && frame) wake();
  });
  io.observe(stage);
  fit();

  return {
    sail: (plan, f, follow) => {
      if (plan === goal.plan && f === goal.f) return;
      if (tall && follow && plan !== goal.plan) {
        const box = lis[plan].getBoundingClientRect();
        const low = innerHeight - 150 - box.bottom;
        const by = box.top < 0 ? box.top : low < 0 ? -low : 0;
        if (by) scrollBy({ top: by, behavior: calm.matches ? "auto" : "smooth" });
      }
      goal.plan = plan;
      goal.f = f;
      wake();
    },
    read: (clientX, clientY) => {
      const box = stage.getBoundingClientRect();
      const x = clientX - box.left - boat.w / 2;
      const y = clientY - box.top;
      let plan = 0;
      if (tall) while (plan < 2 && y < bodies[plan].rest - boat.draft - 12) plan++;
      else while (plan < 2 && clientX - box.left > bodies[plan].x1) plan++;
      const a = berth(plan, 0);
      const b = berth(plan, 1);
      return { plan, f: clamp((x - a) / (b - a || 1), 0, 1) };
    },
    stir: (clientX, clientY) => {
      const box = stage.getBoundingClientRect();
      const x = clientX - box.left;
      const b = bodies.find((k) => x > k.x0 && x < k.x1 && Math.abs(clientY - box.top - k.y) < 26);
      const move = Number.isNaN(stirred) ? 0 : clamp(x - stirred, -30, 30);
      stirred = b ? x : Number.NaN;
      if (!b || !move || calm.matches) return;
      push(b, x, -Math.abs(move) * 1.6, 1.5);
      wake();
    },
    stop: () => {
      cancelAnimationFrame(frame);
      frame = 0;
      ro.disconnect();
      io.disconnect();
      for (const b of bubbles) b.el.remove();
      delete stage.dataset.live;
    },
  };
}
