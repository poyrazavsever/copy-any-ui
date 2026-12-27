/**
 * The string between the two cans and the letters that ride on it.
 *
 * The string has a fixed length. Cans closer than that: it hangs, and the letters slide into a heap
 * at its lowest point. Cans at full stretch: it snaps straight, a wave runs along it from the can
 * that was pulled, and every letter the wave reaches rides out to its place in the line.
 * Letters are ordinary spans; at rest in the line their transform is empty.
 */

const N = 72;
const DT = 1 / 240;

type Letter = {
  el: HTMLElement;
  /** Middle of the letter in the finished line, and how far its foot is above the string. */
  sx: number;
  sy: number;
  w: number;
  /** Its spot in the heap: sideways from the middle, height above the string, turn. */
  hx: number;
  hy: number;
  hr: number;
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  vr: number;
  told: boolean;
};

export type Line = {
  /** Let the string go, ask for the new words, pull again. */
  say: (k: number) => void;
  /** New words are in the page. */
  words: () => void;
  grab: (side: 0 | 1, clientX: number) => void;
  move: (clientX: number) => void;
  drop: () => void;
  stop: () => void;
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** The same "random" number for the same letter, every time. */
const chance = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

export function makeLine(
  stage: HTMLElement,
  swap: (k: number) => void,
  taut: (yes: boolean) => void,
): Line {
  const cans = [...stage.querySelectorAll<HTMLElement>("[data-can]")];
  const string = stage.querySelector<SVGPathElement>("[data-string]") as SVGPathElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  let letters: Letter[] = [];
  /** String ends at full stretch, its height, and how far a can comes in to loosen it. */
  let x0 = 0;
  let x1 = 0;
  let y0 = 0;
  let give = 60;
  /** From the point a can turns about to its closed end, and how low that end hangs now. */
  let arm = 0;
  let low = 0;
  let em = 40;
  let rootX = 0;

  const off = [0, 0];
  const speed = [0, 0];
  const h = new Float32Array(N);
  const v = new Float32Array(N);
  let loose = 0;
  let tight = true;
  let front = [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];
  let held: { side: 0 | 1; from: number; was: number; at: number } | null = null;
  let wanted = -1;
  /** 0 nothing, 1 letting go, 2 waiting for the words, 3 the heap before the pull. */
  let act = 0;
  let clock = 0;
  let size = 1;
  let frame = 0;
  let last = 0;
  let owed = 0;
  let quiet = 0;
  let seen = true;
  let said = true;
  let dead = false;

  const tell = (yes: boolean) => {
    if (yes !== said) taut(yes);
    said = yes;
  };

  const length = () => x1 - x0;
  const ends = () => [x0 + off[0], x1 - off[1]];
  const sag = () => {
    const [a, b] = ends();
    const d = b - a;
    const spare = length() - d;
    return spare > 0 ? Math.sqrt(0.375 * d * spare) : 0;
  };
  /** Loose cans tip forward, which carries the ends of the string down. */
  const tip = () => {
    const [a, b] = ends();
    return clamp((Math.atan2(sag() * 4, b - a) * 180) / Math.PI / 2.2, 0, 22);
  };
  const nod = (deg: number) => arm * Math.sin((deg * Math.PI) / 180);
  const height = (x: number, deep: number) => {
    const [a, b] = ends();
    const u = clamp((x - a) / (b - a), 0, 1);
    const f = u * (N - 1);
    const i = Math.min(N - 2, Math.floor(f));
    return low + deep * 4 * u * (1 - u) + h[i] + (h[i + 1] - h[i]) * (f - i);
  };

  /** Letters are dropped one after another on the lowest spot near where they fall. */
  const pile = () => {
    const half = clamp(length() * 0.17, 74, 170);
    const cell = 6;
    const top = new Float32Array(Math.ceil((half * 2) / cell) + 1);
    const order = letters.map((_, i) => i).sort((a, b) => chance(a) - chance(b));
    const mid = (x0 + x1) / 2;
    for (const i of order) {
      const l = letters[i];
      const lean = clamp((l.sx - mid) / (length() / 2), -1, 1);
      let best = 0;
      let least = Number.POSITIVE_INFINITY;
      for (let t = 0; t < 5; t++) {
        const x = clamp(
          lean * half * 0.5 + (chance(i * 7 + t) + chance(i * 3 + t * 5) - 1) * half * 0.9,
          -half + l.w / 2,
          half - l.w / 2,
        );
        const from = Math.floor((x - l.w / 2 + half) / cell);
        const to = Math.min(top.length - 1, Math.floor((x + l.w / 2 + half) / cell));
        let y = 0;
        for (let c = Math.max(0, from); c <= to; c++) y = Math.max(y, top[c]);
        const cost = y + Math.abs(x) * 0.22;
        if (cost < least) {
          least = cost;
          best = x;
        }
      }
      const from = Math.max(0, Math.floor((best - l.w / 2 + half) / cell));
      const to = Math.min(top.length - 1, Math.floor((best + l.w / 2 + half) / cell));
      let y = 0;
      for (let c = from; c <= to; c++) y = Math.max(y, top[c]);
      const tall = em * 0.42;
      for (let c = from; c <= to; c++) top[c] = y + tall;
      l.hx = best;
      l.hy = y;
      l.hr = (chance(i * 5 + 2) - 0.5) * 150;
    }
  };

  const measure = () => {
    const box = stage.getBoundingClientRect();
    rootX = box.left;
    const [a, b] = cans.map((c) => c.offsetLeft + (c.dataset.can === "0" ? c.offsetWidth : 0));
    x0 = a;
    x1 = b;
    arm = cans[0].offsetWidth * 0.6;
    y0 = cans[0].offsetTop + cans[0].offsetHeight / 2;
    give = clamp(length() * 0.066, 15, 74);
    const spans = [...stage.querySelectorAll<HTMLElement>("[data-letter]")];
    if (spans[0]) em = Number.parseFloat(getComputedStyle(spans[0]).fontSize);
    const old = letters;
    letters = spans.map((el, i) => {
      let x = el.offsetWidth / 2;
      let y = el.offsetHeight;
      for (let n: HTMLElement | null = el; n && n !== stage; n = n.offsetParent as HTMLElement) {
        x += n.offsetLeft;
        y += n.offsetTop;
      }
      const was = old[i]?.el === el ? old[i] : null;
      return {
        el,
        sx: x,
        sy: y - y0,
        w: el.offsetWidth,
        hx: 0,
        hy: 0,
        hr: 0,
        x: was?.x ?? x,
        y: was?.y ?? 0,
        r: was?.r ?? 0,
        vx: 0,
        vy: 0,
        vr: 0,
        told: was?.told ?? true,
      };
    });
    pile();
  };

  const toHeap = (l: Letter) => {
    l.told = false;
    l.x = (x0 + x1) / 2 + l.hx;
    l.y = height(l.x, sag()) - l.hy;
    l.r = l.hr;
    l.vx = l.vy = l.vr = 0;
  };

  const step = () => {
    // Cans: each on a spring, or in your hand.
    const goal = act === 1 || act === 2 || act === 3 ? give : 0;
    const before = off[0] + off[1];
    for (const side of [0, 1] as const) {
      if (held?.side === side) {
        const dir = side ? -1 : 1;
        const pulled = held.was + (held.at - held.from) * dir;
        const to = pulled < 0 ? -26 * (1 - Math.exp(pulled / 60)) : Math.min(pulled, give * 2.2);
        speed[side] = (to - off[side]) * 40;
      } else speed[side] += (150 * (goal - off[side]) - 17 * speed[side]) * DT;
      off[side] += speed[side] * DT;
    }
    const spare = off[0] + off[1];
    const deep = sag();
    low = nod(tip());
    const was = loose;
    loose = clamp(spare / (give * 2), 0, 1);

    // The moment it goes taut.
    if (!tight && spare < 1.2) {
      tight = true;
      const hit = clamp((before - spare) / DT, 60, 900);
      const side = held ? held.side : Math.abs(speed[0]) > Math.abs(speed[1]) ? 0 : 1;
      const kick = 300 + hit * 1.1;
      for (let i = 0; i < 9; i++) {
        const k = side ? N - 2 - i : 1 + i;
        v[k] -= Math.sin(((i + 1) / 10) * Math.PI) * kick;
      }
      // Sliding out from under the heap, it throws the middle up a little.
      for (let i = 0; i < N; i++) v[i] -= Math.sin((i / (N - 1)) * Math.PI) * 190;
      front = side ? [x1, x1] : [x0, x0];
    }
    if (tight && spare > give * 0.34) {
      tight = false;
      front = [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];
      for (const l of letters) {
        l.told = false;
        l.vy = -40 - chance(l.sx) * 90;
        l.vr = (chance(l.sx + 3) - 0.5) * 500;
      }
    }
    if (tight && front[0] <= front[1]) {
      const run = length() * 1.5 * DT;
      front[0] -= run;
      front[1] += run;
      for (const l of letters) {
        if (l.told) continue;
        // The wave wakes the letters whose place it has reached.
        if (l.sx < front[0] || l.sx > front[1]) continue;
        l.told = true;
        l.vy -= 260 + chance(l.sx) * 160;
      }
    }

    // The string: stiffer the harder it is pulled.
    const pull = clamp(-spare / 26, 0, 1);
    const c = tight ? 5200 + pull * 9000 : 900;
    const drag = tight ? 3.8 : 6;
    let stir = 0;
    for (let i = 1; i < N - 1; i++)
      v[i] += (c * (h[i - 1] + h[i + 1] - 2 * h[i]) - drag * v[i] - 60 * h[i]) * DT;
    for (let i = 1; i < N - 1; i++) {
      h[i] = clamp(h[i] + v[i] * DT, -46, 46);
      stir = Math.max(stir, Math.abs(h[i]), Math.abs(v[i]) * 0.02);
    }

    // Letters.
    const mid = (x0 + x1) / 2 + (off[0] - off[1]) / 2;
    let far = 0;
    for (const l of letters) {
      if (l.told) {
        const ground = height(l.x, deep) + l.sy;
        l.vx += (95 * (l.sx - l.x) - 15 * l.vx) * DT;
        l.vy += (230 * (ground - l.y) - 19 * l.vy) * DT;
        l.vr += (130 * (0 - l.r) - 15 * l.vr) * DT;
      } else {
        const to = mid + l.hx;
        const ground = height(l.x, deep) - l.hy;
        l.vx += (70 * (to - l.x) - 13 * l.vx) * DT;
        l.vy += 2300 * DT;
        l.vr += (90 * (l.hr - l.r) - 12 * l.vr) * DT;
        if (l.y + l.vy * DT > ground) {
          l.y = ground;
          l.vy = l.vy > 160 ? l.vy * -0.22 : 0;
        }
        far = Math.max(far, Math.abs(to - l.x));
      }
      l.x += l.vx * DT;
      l.y += l.vy * DT;
      l.r += l.vr * DT;
      if (l.told) far = Math.max(far, Math.abs(l.sx - l.x), Math.abs(l.vy) * 0.03, Math.abs(l.r));
    }
    if (tight && far < 14 && front[0] < x0 && front[1] > x1) tell(true);
    else if (!tight) tell(false);

    // New words: let go, change the heap, pull.
    if (act) {
      clock += DT;
      if (act === 1) {
        if (clock > 0.42) size = Math.max(0, size - DT * 7);
        if (size === 0) {
          act = 2;
          swap(wanted);
        }
      } else if (act === 3) {
        size = Math.min(1, size + DT * 6);
        if (clock > 0.5 && !held) act = 0;
      }
    }
    const still =
      !act &&
      !held &&
      stir < 0.15 &&
      far < 0.2 &&
      Math.abs(speed[0]) + Math.abs(speed[1]) < 0.5 &&
      Math.abs(was - loose) < 0.001;
    quiet = still ? quiet + DT : 0;
  };

  const paint = () => {
    const [a, b] = ends();
    const deep = sag();
    const lean = tip();
    low = nod(lean);
    // The cans nod with the wave; the first and last bit of string goes with them.
    const near = [clamp(h[3] * 0.5, -5, 5), clamp(h[N - 4] * 0.5, -5, 5)];
    h[0] = nod(near[0]);
    h[N - 1] = nod(near[1]);
    let d = "";
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const x = a + (b - a) * u;
      const y = y0 + low + deep * 4 * u * (1 - u) + h[i];
      d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    // A tipped can draws its end back a little: the string goes all the way to the knot.
    const back = arm * (1 - Math.cos((lean * Math.PI) / 180));
    const knot = (x: number, i: number) => `${x.toFixed(1)} ${(y0 + low + h[i]).toFixed(1)}`;
    string.setAttribute(
      "d",
      `M${knot(a - back, 0)}${d.replace("M", "L")}L${knot(b + back, N - 1)}`,
    );
    cans[0].style.transform = `translate3d(${off[0].toFixed(2)}px,0,0) rotate(${(lean + near[0]).toFixed(2)}deg)`;
    cans[1].style.transform = `translate3d(${(-off[1]).toFixed(2)}px,0,0) rotate(${(-lean - near[1]).toFixed(2)}deg)`;
    for (const l of letters) {
      const dx = l.x - l.sx;
      const dy = l.y - l.sy;
      const plain = Math.abs(dx) + Math.abs(dy) + Math.abs(l.r) < 0.12 && size === 1;
      l.el.style.transform = plain
        ? ""
        : `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) rotate(${l.r.toFixed(1)}deg) scale(${size.toFixed(2)})`;
    }
  };

  const settle = () => {
    act = 0;
    size = 1;
    off.fill(0);
    speed.fill(0);
    h.fill(0);
    v.fill(0);
    tight = true;
    loose = 0;
    held = null;
    front = [x0 - 1, x1 + 1];
    for (const l of letters) {
      l.told = true;
      l.x = l.sx;
      l.y = l.sy;
      l.r = l.vx = l.vy = l.vr = 0;
    }
    paint();
    tell(true);
  };

  const run = (now: number) => {
    owed = Math.min(owed + Math.max(0, now - last) / 1000, 0.04);
    last = now;
    while (owed >= DT) {
      step();
      owed -= DT;
    }
    paint();
    frame = quiet > 0.3 ? 0 : requestAnimationFrame(run);
  };
  const wake = () => {
    quiet = 0;
    if (frame || dead) return;
    last = performance.now();
    frame = requestAnimationFrame(run);
  };

  const fit = () => {
    for (const l of letters) l.el.style.transform = "";
    measure();
    if (act === 2) return;
    settle();
  };
  const ro = new ResizeObserver(fit);
  ro.observe(stage);
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen || !frame) return;
    // Nobody is looking: finish at once.
    cancelAnimationFrame(frame);
    frame = 0;
    if (act === 1) swap(wanted);
    settle();
  });
  io.observe(stage);
  measure();
  settle();
  document.fonts?.ready.then(() => !frame && !dead && fit());

  return {
    say: (k) => {
      wanted = k;
      if (calm.matches || !seen) {
        act = 2;
        swap(k);
        return;
      }
      if (act === 1) return;
      act = 1;
      clock = loose > 0.6 ? 0.4 : 0;
      wake();
    },
    words: () => {
      if (calm.matches || !seen) {
        measure();
        settle();
        return;
      }
      for (const l of letters) l.el.style.transform = "";
      letters = [];
      measure();
      for (const l of letters) toHeap(l);
      size = 0;
      act = 3;
      clock = 0;
      paint();
      wake();
    },
    grab: (side, clientX) => {
      if (calm.matches) return;
      held = { side, from: clientX - rootX, was: off[side], at: clientX - rootX };
      wake();
    },
    move: (clientX) => {
      if (!held) return;
      held.at = clientX - rootX;
      wake();
    },
    drop: () => {
      held = null;
      wake();
    },
    stop: () => {
      dead = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      for (const l of letters) l.el.style.transform = "";
    },
  };
}
