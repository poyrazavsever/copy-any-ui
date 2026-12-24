/** Eight small machines. Each one owns a few springs and paints itself from them. */

export class Spring {
  x = 0;
  v = 0;
  to = 0;
  constructor(
    private stiff: number,
    private damp: number,
  ) {}
  tick(dt: number) {
    this.v += ((this.to - this.x) * this.stiff - this.v * this.damp) * dt;
    this.x += this.v * dt;
    return Math.abs(this.v) > 0.003 || Math.abs(this.to - this.x) > 0.001;
  }
  land() {
    this.x = this.to;
    this.v = 0;
  }
}

export type Toy = {
  el: HTMLElement;
  springs: Spring[];
  /** The pointer: how near it is (0 to 1) and where, seen from the middle of the toy, in ems. */
  feel: (near: number, x: number, y: number) => void;
  press: () => void;
  draw: () => void;
};

const part = (el: Element, name: string) => el.querySelector(`[data-part="${name}"]`);
const put = (el: Element | null, transform: string) => el?.setAttribute("transform", transform);
const n2 = (v: number) => v.toFixed(2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Its shaft turns in the lock, and the two halves of the disc slide apart and back. */
function key(el: HTMLElement): Toy {
  const turn = new Spring(70, 11);
  const lean = new Spring(160, 18);
  const [shaft, up, low] = ["shaft", "up", "low"].map((p) => part(el, p));
  return {
    el,
    springs: [turn, lean],
    feel: (near) => {
      lean.to = near;
    },
    press: () => {
      turn.to += 1;
    },
    draw: () => {
      const a = turn.x * Math.PI;
      const apart = Math.sin(a) ** 2;
      const flat = Math.cos(a + lean.x * 0.5);
      put(shaft, `translate(${n2(lean.x * 5 + apart * 7)} 47) scale(1 ${n2(flat)})`);
      put(up, `translate(${n2(apart * 17)} 0)`);
      put(low, `translate(${n2(-apart * 17)} 0)`);
    },
  };
}

/** Pulled back on its string, then off through the top corner and in again from below. */
function arrow(el: HTMLElement): Toy {
  const fly = new Spring(46, 11);
  const pull = new Spring(200, 16);
  const [head, string] = ["head", "string"].map((p) => part(el, p));
  return {
    el,
    springs: [fly, pull],
    feel: (near) => {
      pull.to = near;
    },
    press: () => {
      fly.to += 1;
      pull.v += 9;
    },
    draw: () => {
      const loop = ((((fly.x + 0.5) % 1) + 1) % 1) - 0.5;
      const d = loop * 170 - pull.x * 7;
      put(head, `translate(${n2(d)} ${n2(-d)})`);
      string?.setAttribute("d", `M6 88Q28 ${n2(88 + pull.x * 16)} 50 88`);
    },
  };
}

/** They follow the pointer over the whole page and blink when poked. */
function eyes(el: HTMLElement): Toy {
  const x = new Spring(130, 15);
  const y = new Spring(130, 15);
  const lid = new Spring(240, 20);
  const nose = new Spring(90, 10);
  const parts = ["left", "right"].map((p) => part(el, p));
  const looks = ["see-left", "see-right"].map((p) => part(el, p));
  const cross = part(el, "nose");
  return {
    el,
    springs: [x, y, lid, nose],
    feel: (_, px, py) => {
      const far = Math.hypot(px, py) || 1;
      const much = Math.min(1, far / 1.2);
      x.to = (px / far) * much;
      y.to = (py / far) * much;
    },
    press: () => {
      lid.v = 26;
      nose.to += 1;
    },
    draw: () => {
      const shut = Math.min(0.94, Math.max(0, lid.x));
      for (const [i, eye] of parts.entries())
        put(eye, `translate(${i ? 119 : 24} 24) scale(${n2(1 + shut * 0.1)} ${n2(1 - shut)})`);
      for (const look of looks) put(look, `translate(${n2(x.x * 10)} ${n2(y.x * 10)})`);
      put(cross, `translate(71.5 24) rotate(${n2(nose.x * 90)})`);
    },
  };
}

/** A switch in a speech bubble: the ring slides from one side to the other and pulls its rod along. */
function bubble(el: HTMLElement): Toy {
  const side = new Spring(110, 12);
  const lean = new Spring(160, 18);
  const [ring, rod, dot, shell] = ["ring", "rod", "dot", "shell"].map((p) => part(el, p));
  let on = 0;
  return {
    el,
    springs: [side, lean],
    feel: (near) => {
      lean.to = near;
    },
    press: () => {
      on = 1 - on;
      side.to = on;
    },
    draw: () => {
      const t = side.x + (on ? -1 : 1) * lean.x * 0.12;
      const c = mix(146, 60, t);
      const end = mix(66, 140, t);
      const way = c > end ? -1 : 1;
      put(ring, `translate(${n2(c)} 47)`);
      rod?.setAttribute("d", `M${n2(c + way * Math.min(17, Math.abs(end - c)))} 47H${n2(end)}`);
      put(dot, `translate(${n2(mix(46, 160, t))} 47)`);
      const tilt = Math.max(-1, Math.min(1, side.v * 0.12));
      put(shell, `rotate(${n2(tilt * 5)} 10 94)`);
    },
  };
}

/** Two half wheels, rolling over one after the other. */
function halves(el: HTMLElement): Toy {
  const wheels = [new Spring(64, 9.5), new Spring(46, 8.5)];
  const lean = new Spring(150, 16);
  const parts = ["one", "two"].map((p) => part(el, p));
  return {
    el,
    springs: [...wheels, lean],
    feel: (near, x) => {
      lean.to = near * (x < 0 ? -1 : 1);
    },
    press: () => {
      for (const w of wheels) w.to += 1;
    },
    draw: () => {
      for (const [i, p] of parts.entries())
        put(p, `rotate(${n2(wheels[i].x * 180 + lean.x * 16)} ${23.5 + i * 47} 47)`);
    },
  };
}

/** Two sails: the first tips over and knocks the second. */
function sails(el: HTMLElement): Toy {
  const one = new Spring(120, 13);
  const two = new Spring(120, 11);
  const lean = new Spring(150, 16);
  const parts = ["one", "two"].map((p) => part(el, p));
  return {
    el,
    springs: [one, two, lean],
    feel: (near, x) => {
      lean.to = near * (x < 0 ? -1 : 1);
    },
    press: () => {
      one.to += 1;
    },
    draw: () => {
      if (one.x > one.to - 0.45) two.to = one.to;
      for (const [i, p] of parts.entries())
        put(p, `rotate(${n2((i ? two : one).x * 90 + lean.x * 9)} ${40 + i * 80} 40)`);
    },
  };
}

/** A cog that runs along the line under the last word and lifts every letter it passes. */
function cog(el: HTMLElement, letters: HTMLElement[]): Toy {
  const run = new Spring(9, 4.6);
  const lean = new Spring(150, 14);
  const wheel = part(el, "wheel") as HTMLElement | null;
  let left = false;
  return {
    el,
    springs: [run, lean],
    feel: (near) => {
      lean.to = near;
    },
    press: () => {
      left = !left;
      run.to = left ? 1 : 0;
      run.v += left ? 1.1 : -1.1;
    },
    draw: () => {
      if (!wheel) return;
      const size = wheel.offsetWidth;
      const room = el.offsetWidth - size;
      const t = Math.max(0, Math.min(1, run.x + lean.x * (left ? -0.02 : 0.02)));
      const x = room * (1 - t);
      wheel.style.transform = `translateX(${n2(x)}px) rotate(${n2((x / size) * 114.6)}deg)`;
      const fast = Math.min(1, Math.abs(run.v) * 1.6);
      for (const l of letters) {
        const d = (l.offsetLeft + l.offsetWidth / 2 - x - size / 2) / (size * 1.25);
        const up = Math.exp(-d * d) * fast;
        l.style.transform =
          up > 0.004 ? `translateY(${n2(up * -size * 0.62)}px) rotate(${n2(d * up * 7)}deg)` : "";
      }
    },
  };
}

const make = { key, arrow, eyes, bubble, halves, sails } as const;

export function build(root: HTMLElement): Toy[] {
  const letters = [...root.querySelectorAll<HTMLElement>("[data-letter]")];
  return [...root.querySelectorAll<HTMLElement>("[data-toy]")].map((el) => {
    const name = el.dataset.toy as keyof typeof make | "cog";
    return name === "cog" ? cog(el, letters) : make[name](el);
  });
}
