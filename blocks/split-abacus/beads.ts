import { ROD } from "./sums";

/*
 * The beads. Each rod is a line: a bead rolls to the side it belongs to, pushes the ones in its way
 * and knocks against the frame. A held bead follows the finger and takes its neighbours along.
 */

type Rod = {
  el: HTMLElement;
  beads: HTMLElement[];
  x: number[];
  v: number[];
  long: number;
  /** How many beads stand on the counted side. */
  count: number;
  held: number;
  aim: number;
};

const STEP = 1 / 240;
const PULL = 5200;

export type Rods = ReturnType<typeof makeRods>;

export function makeRods(
  root: HTMLElement,
  tell: {
    wish: (person: number, count: number) => void;
    click: (force: number, side: number) => void;
  },
) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const rods: Rod[] = [...root.querySelectorAll<HTMLElement>("[data-rod]")].map((el) => ({
    el,
    beads: [...el.querySelectorAll<HTMLElement>("[data-bead]")],
    x: new Array(ROD).fill(0),
    v: new Array(ROD).fill(0),
    long: 0,
    count: 0,
    held: -1,
    aim: 0,
  }));
  let wide = 1;
  let frame = 0;
  let then = 0;
  let spare = 0;

  const home = (r: Rod, i: number) => (i < ROD - r.count ? i * wide : r.long - (ROD - i) * wide);
  const draw = () => {
    for (const r of rods)
      for (let i = 0; i < ROD; i++)
        r.beads[i].style.transform = `translate3d(${r.x[i].toFixed(2)}px, 0, 0)`;
  };
  const place = (r: Rod) => {
    for (let i = 0; i < ROD; i++) {
      r.x[i] = home(r, i);
      r.v[i] = 0;
    }
  };

  const step = (r: Rod) => {
    let quick = 0;
    for (let i = 0; i < ROD; i++) {
      if (i === r.held) {
        const next = r.x[i] + (r.aim - r.x[i]) * 0.22;
        r.v[i] = (next - r.x[i]) / STEP;
        r.x[i] = next;
        quick = Math.max(quick, Math.abs(r.v[i]));
        continue;
      }
      const to = home(r, i);
      const off = to - r.x[i];
      if (Math.abs(off) < 0.4 && Math.abs(r.v[i]) < 30) {
        r.x[i] = to;
        r.v[i] = 0;
        continue;
      }
      r.v[i] += Math.sign(off) * PULL * STEP;
      r.v[i] *= 1 - 1.6 * STEP;
      const next = r.x[i] + r.v[i] * STEP;
      if (Math.sign(to - next) !== Math.sign(off)) {
        const hit = Math.abs(r.v[i]);
        if (hit > 140) tell.click(Math.min(1, hit / 1700), r.el.offsetLeft + to > 400 ? 0.5 : -0.5);
        r.x[i] = to;
        r.v[i] *= hit > 260 ? -0.16 : 0;
      } else r.x[i] = next;
      quick = Math.max(quick, Math.abs(r.v[i]) + 1);
    }
    /* Beads cannot pass through one another: first push away from the held one, then the rest. */
    const push = (a: number, b: number) => {
      const lap = r.x[a] + wide - r.x[b];
      if (lap <= 0) return;
      const va = r.v[a];
      const vb = r.v[b];
      if (a === r.held) {
        r.x[b] += lap;
        r.v[b] = Math.max(vb, va);
      } else if (b === r.held) {
        r.x[a] -= lap;
        r.v[a] = Math.min(va, vb);
      } else {
        const right = b > ROD - 1 - r.count;
        const left = a < ROD - r.count;
        if (left && !right) r.x[b] += lap;
        else if (right && !left) r.x[a] -= lap;
        else {
          r.x[a] -= lap / 2;
          r.x[b] += lap / 2;
        }
        if (va > vb) {
          if (va - vb > 220) tell.click(Math.min(1, (va - vb) / 2000), 0);
          r.v[a] = vb * 0.9;
          r.v[b] = va * 0.9;
        }
      }
    };
    if (r.held >= 0) {
      for (let i = r.held; i < ROD - 1; i++) {
        if (r.x[i] + wide > r.x[i + 1]) {
          r.x[i + 1] = r.x[i] + wide;
          r.v[i + 1] = Math.max(r.v[i + 1], r.v[i]);
        }
      }
      for (let i = r.held; i > 0; i--) {
        if (r.x[i - 1] + wide > r.x[i]) {
          r.x[i - 1] = r.x[i] - wide;
          r.v[i - 1] = Math.min(r.v[i - 1], r.v[i]);
        }
      }
    }
    for (let i = 0; i < ROD - 1; i++) if (i !== r.held && i + 1 !== r.held) push(i, i + 1);
    for (let i = 0; i < ROD; i++)
      r.x[i] = Math.max(i * wide, Math.min(r.long - (ROD - i) * wide, r.x[i]));
    return quick;
  };

  const tick = (now: number) => {
    const dt = Math.max(0, Math.min(0.04, (now - then) / 1000));
    then = now;
    spare += dt;
    /* A frame too short for a step says nothing about rest. */
    let quick = spare < STEP ? 1 : 0;
    while (spare >= STEP) {
      spare -= STEP;
      for (const r of rods) quick = Math.max(quick, step(r));
    }
    draw();
    frame = quick > 0 || rods.some((r) => r.held >= 0) ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (frame || document.hidden) return;
    then = performance.now();
    frame = requestAnimationFrame(tick);
  };

  return {
    measure() {
      for (const r of rods) {
        r.long = r.el.clientWidth;
        wide = r.beads[0].offsetWidth;
        place(r);
      }
      draw();
    },
    set(counts: number[], now = false) {
      counts.forEach((c, i) => {
        rods[i].count = c;
        if (now || (calm.matches && rods[i].held < 0)) place(rods[i]);
      });
      if (now || calm.matches) draw();
      else wake();
    },
    grab(person: number, x: number) {
      const r = rods[person];
      const at = x - r.el.getBoundingClientRect().left;
      let best = 0;
      let far = Number.POSITIVE_INFINITY;
      for (let i = 0; i < ROD; i++) {
        const d = Math.abs(r.x[i] + wide / 2 - at);
        if (d < far) {
          far = d;
          best = i;
        }
      }
      r.held = best;
      r.aim = r.x[best];
      wake();
      return { bead: best, slip: at - r.x[best] };
    },
    drag(person: number, x: number, slip: number) {
      const r = rods[person];
      const i = r.held;
      if (i < 0) return;
      const at = x - r.el.getBoundingClientRect().left - slip;
      const low = i * wide;
      const high = r.long - (ROD - i) * wide;
      r.aim = Math.max(low, Math.min(high, at));
      /* Past the middle of its way the bead belongs to the other side, and all beyond it too. */
      const over = r.aim > (low + high) / 2;
      const count = over ? Math.max(r.count, ROD - i) : Math.min(r.count, ROD - 1 - i);
      if (count !== r.count) tell.wish(person, count);
      wake();
    },
    drop(person: number) {
      rods[person].held = -1;
      if (calm.matches) {
        place(rods[person]);
        draw();
      } else wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
    wake,
  };
}

/** Wood on wood, made on the spot and only when asked for. */
export function makeKnock() {
  let audio: AudioContext | null = null;
  let last = 0;
  return {
    on() {
      audio ??= new AudioContext();
      audio.resume();
    },
    off: () => audio?.suspend(),
    hit(force: number, side: number) {
      if (audio?.state !== "running") return;
      const t = audio.currentTime;
      if (t - last < 0.014) return;
      last = t;
      const pan = audio.createStereoPanner();
      pan.pan.value = side;
      pan.connect(audio.destination);
      for (const [hz, loud, long] of [
        [980, 0.16, 0.035],
        [1740, 0.07, 0.02],
      ]) {
        const tone = audio.createOscillator();
        const gain = audio.createGain();
        tone.type = "triangle";
        tone.frequency.setValueAtTime(hz * (0.94 + force * 0.16), t);
        gain.gain.setValueAtTime(loud * (0.25 + force * 0.75), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + long);
        tone.connect(gain).connect(pan);
        tone.start(t);
        tone.stop(t + long);
      }
    },
    stop: () => audio?.close(),
  };
}
