/*
 * The grove: line-drawn conifers on a hill. Every tree has a fixed place, height and set of
 * branches, so tree number 7 is always the same tree. `plant(n)` lets trees 0..n-1 grow and the
 * rest shrink back; each one draws itself from the ground up. The loop stops when nothing grows.
 */

const MOST = 260;

type Branch = { at: number; side: number; len: number; dip: number };
type Tree = {
  x: number;
  depth: number;
  height: number;
  lean: number;
  branches: Branch[];
  grown: number;
  from: number;
};

export type Grove = { plant: (count: number) => void; stop: () => void };

function random(seed: number) {
  let a = seed * 7919 + 13;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function grow(i: number): Tree {
  const r = random(i + 3);
  const tiers = 12 + Math.floor(r() * 5);
  const branches: Branch[] = [];
  for (let k = 0; k < tiers; k++)
    for (const side of [-1, 1]) {
      const at = 0.13 + (k / tiers) * 0.84 + (r() - 0.5) * 0.03;
      branches.push({
        at,
        side,
        len: (1 - at) * 0.31 * (0.72 + r() * 0.5) + 0.02,
        dip: 0.3 + r() * 0.25,
      });
    }
  return {
    // Two steps, picked by search, that spread 5, 12, 25 or 125 trees without rows or clumps.
    x: ((0.31 + i * 0.839) % 1) + (r() - 0.5) * 0.04,
    depth: (0.77 + i * 0.608) % 1,
    height: 0.8 + r() * 0.45,
    lean: (r() - 0.5) * 0.05,
    branches,
    grown: 0,
    from: 0,
  };
}

const sizeFor = (count: number) => Math.min(1, (30 / Math.max(count, 1)) ** 0.24);

/** Fast out of the ground, a small overshoot, then rest. */
function spring(x: number) {
  const c = 1.15;
  return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2;
}

export function createGrove(canvas: HTMLCanvasElement, beside: HTMLElement): Grove | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const css = getComputedStyle(canvas);
  const light = css.getPropertyValue("--sec-accent").trim();
  const mid = css.getPropertyValue("--sec-light").trim();
  const ground = css.getPropertyValue("--sec-ground").trim();
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const trees = Array.from({ length: MOST }, (_, i) => grow(i));
  const order = trees.map((_, i) => i).sort((a, b) => trees[a].depth - trees[b].depth);

  let w = 0;
  let h = 0;
  let left = 0;
  let size = 1;
  let count = 0;
  let clock = 0;
  let last = 0;
  let frame = 0;
  let visible = true;

  // The hill, in shares of the canvas: a long slope that rises to the right.
  const top = (x: number) =>
    h * (0.6 - 0.2 * Math.sin(x * 1.9 + 0.1) + 0.035 * Math.sin(x * 7 + 1));

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    // Trees only stand on open ground: right of the panel, or across the full width on phones.
    const box = beside.getBoundingClientRect();
    left = box.width < w * 0.7 ? box.right - canvas.getBoundingClientRect().left + 20 : 0;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function tree(t: Tree) {
    if (!ctx || t.grown <= 0) return;
    const g = spring(t.grown);
    const near = 0.45 + t.depth * 0.75;
    const unit = Math.min(h * 0.27, 150) * size;
    const tall = unit * t.height * near;
    const x = left + (w - left) * (0.07 + t.x * 0.85);
    const start = top(x / w);
    const y = start + 6 + (h * 0.87 - start) * t.depth ** 1.25;
    const up = tall * g;
    // The body is filled with the colour of the hill, so a near tree covers the ones behind it.
    const lowest = t.branches[0].at;
    const half = tall * 0.24 * Math.min(Math.max((t.grown - 0.12) / 0.6, 0), 1);
    ctx.fillStyle = ground;
    ctx.beginPath();
    ctx.moveTo(x + t.lean * up, y - up);
    ctx.lineTo(x - half, y - up * lowest + half * 0.45);
    ctx.lineTo(x + half, y - up * lowest + half * 0.45);
    ctx.fill();
    ctx.strokeStyle = t.depth > 0.3 ? light : mid;
    ctx.lineWidth = 0.75 + near * 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x, y - up * 0.5, x + t.lean * up, y - up);
    for (const b of t.branches) {
      // A branch opens once the trunk has passed it.
      const open = Math.min(Math.max((t.grown - b.at * 0.62) / 0.38, 0), 1);
      if (open === 0) continue;
      const o = spring(open);
      const by = y - up * b.at;
      const bx = x + t.lean * up * b.at * b.at;
      const reach = tall * b.len * o * b.side;
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(
        bx + reach * 0.45,
        by + Math.abs(reach) * b.dip * 0.95,
        bx + reach,
        by + Math.abs(reach) * b.dip,
      );
    }
    ctx.stroke();
  }

  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ground;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let i = 0; i <= 60; i++) ctx.lineTo((i / 60) * w, top(i / 60));
    ctx.lineTo(w, h);
    ctx.fill();
    ctx.lineCap = "round";
    for (const i of order) tree(trees[i]);
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    clock += dt;
    // A crowded hill is seen from further away, so its trees are a little smaller.
    const goalSize = sizeFor(count);
    size += (goalSize - size) * Math.min(1, dt * 3);
    let busy = Math.abs(goalSize - size) > 0.002;
    trees.forEach((t, i) => {
      const goal = i < count ? 1 : 0;
      if (t.grown === goal) return;
      busy = true;
      if (clock < t.from) return;
      t.grown = goal ? Math.min(1, t.grown + dt / 1.15) : Math.max(0, t.grown - dt / 0.35);
    });
    draw();
    if (busy) run();
  }

  function run() {
    if (!frame && visible) frame = requestAnimationFrame(tick);
  }

  const ro = new ResizeObserver(() => {
    resize();
    draw();
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    last = performance.now();
    if (visible) run();
  });
  io.observe(canvas);

  return {
    plant(n) {
      const next = Math.min(n, MOST);
      if (still.matches) {
        count = next;
        size = sizeFor(count);
        trees.forEach((t, i) => {
          t.grown = i < count ? 1 : 0;
        });
        draw();
        return;
      }
      // New trees come up one after the other, all within a second.
      const added = trees.map((t, i) => (i < next && t.grown < 1 ? i : -1)).filter((i) => i >= 0);
      const gap = Math.min(0.075, 0.95 / Math.max(added.length, 1));
      added.forEach((i, k) => {
        trees[i].from = clock + k * gap;
      });
      for (let i = next; i < MOST; i++) trees[i].from = 0;
      count = next;
      if (!frame) last = performance.now();
      run();
    },
    stop() {
      cancelAnimationFrame(frame);
      visible = false;
      ro.disconnect();
      io.disconnect();
    },
  };
}
