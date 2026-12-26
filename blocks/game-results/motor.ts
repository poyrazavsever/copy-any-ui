/*
 * Clockwork. Each car is wound up, lets go, rolls to its place and stops with a rattle; then the
 * podium comes up from below and throws the cars a little on their springs.
 */

export interface Spot {
  x: number;
  high: number;
}

/** Where the cars wait when the page opens: wound down, a little short of their places. */
export const WAIT = -170;
export const FLOOR = 398;
/** Far enough to be out of the picture. */
const AWAY = 1250;
const NEVER = Number.POSITIVE_INFINITY;

const fresh = (dx: number, lift: number) => ({
  dx,
  v: 0,
  goal: dx,
  go: NEVER,
  pitch: 0,
  pitchV: 0,
  heave: 0,
  heaveV: 0,
  shake: 0,
  key: -24,
  keyV: 0,
  /** Seconds into the winding, or -1. */
  wound: -1,
  roll: 0,
  lift,
  liftV: 0,
  up: lift > 0.5,
  upAt: NEVER,
});

export function createMotor(svg: SVGSVGElement, spots: Spot[], calm: boolean, onUp: () => void) {
  const find = (root: Element, name: string) => [
    ...root.querySelectorAll<SVGGElement>(`[data-part="${name}"]`),
  ];
  const parts = [...svg.querySelectorAll<SVGGElement>("[data-place]")].map((root) => ({
    root,
    body: find(root, "body")[0],
    wheels: find(root, "wheel"),
    key: find(root, "key")[0],
    pilot: find(root, "pilot")[0],
    shine: find(root, "shine")[0],
  }));
  const blocks = [...svg.querySelectorAll<SVGGElement>("[data-block]")];
  const cars = spots.map(() => fresh(WAIT, 0));
  let clock = 0;
  let last = 0;
  let frame = 0;
  let shown = true;
  let told = false;
  let comeBack = false;

  const turn = (el: SVGGElement | undefined, value: string) => el?.setAttribute("transform", value);

  function draw() {
    cars.forEach((c, i) => {
      const { x, high } = spots[i];
      const p = parts[i];
      const buzz = c.shake * Math.sin(clock * 74 + i);
      turn(p.root, `translate(${(x + c.dx).toFixed(2)} ${(FLOOR - high * c.lift).toFixed(2)})`);
      turn(
        p.body,
        `translate(${(buzz * 0.8).toFixed(2)} ${(c.heave - Math.abs(buzz) * 0.7).toFixed(2)}) rotate(${(c.pitch + buzz * 0.35).toFixed(3)} 0 -30)`,
      );
      for (const w of p.wheels) turn(w, `rotate(${c.roll.toFixed(1)})`);
      turn(p.key, `rotate(${c.key.toFixed(1)})`);
      if (p.pilot) {
        const [px, py] = (p.pilot.dataset.at ?? "0 0").split(" ");
        const nod = c.shake * 5 * Math.sin(clock * 41) - c.pitch * 2.6;
        turn(p.pilot, `translate(${px} ${py}) rotate(${nod.toFixed(2)} 0 20)`);
      }
      // The light stays where it is while the tin moves under it.
      turn(p.shine, `translate(${((((40 - c.dx * 0.9) % 420) + 420) % 420).toFixed(1)} 0)`);
      turn(blocks[i], `translate(0 ${(high * (1 - c.lift)).toFixed(2)})`);
    });
  }

  /** Third, second, first. The spots are ordered by place. */
  const raise = (after: number) => {
    cars.forEach((c, i) => {
      c.upAt = clock + after + (cars.length - 1 - i) * 0.17;
    });
  };

  function step(dt: number) {
    clock += dt;
    let busy = false;
    for (const c of cars) {
      if (c.wound >= 0) {
        // Three clicks of the ratchet. Every click pushes the car down on its springs.
        const before = Math.floor(c.wound / 0.24);
        c.wound += dt;
        const now = Math.floor(c.wound / 0.24);
        const inside = Math.min(1, (c.wound % 0.24) / 0.15);
        c.key += (-118 * (now + 1 - (1 - inside) ** 3) - 24 - c.key) * Math.min(1, dt * 30);
        if (now > before) {
          c.heaveV += 70;
          c.pitchV -= 26;
          c.shake = 0.7;
        }
        if (c.wound > 0.76) {
          c.wound = -1;
          c.keyV = 900;
          c.pitchV -= 50;
        }
        busy = true;
      }

      let push = 0;
      if (clock >= c.go) {
        const left = c.goal - c.dx;
        const way = Math.sign(left);
        const brake = 2300;
        if (Math.abs(left) < 3 && Math.abs(c.v) < 130) {
          c.shake = 2.6;
          c.pitchV += 90;
          c.dx = c.goal;
          c.v = 0;
          c.go = NEVER;
        } else {
          push = Math.abs(left) < (c.v * c.v) / (2 * brake) + 1 ? -way * brake : way * 1500;
          if (Math.abs(c.v) > 1300 && push * c.v > 0) push = 0;
          c.v += push * dt;
          if (c.v * way < 40) c.v = way * 40;
          c.dx += c.v * dt;
          c.shake = Math.max(c.shake, 0.5);
        }
        busy = true;
      }
      c.roll += (c.v * dt * 180) / (Math.PI * 26);
      // The key runs down with the wheels and then turns out on its own.
      c.keyV += (c.v * 0.55 - c.keyV) * dt * (c.v ? 6 : 2.1);
      if (c.wound < 0) c.key += c.keyV * dt;

      if (clock >= c.upAt) {
        c.up = !c.up;
        c.upAt = NEVER;
      }
      const rise = ((c.up ? 1 : 0) - c.lift) * 210 - c.liftV * 15;
      c.liftV += rise * dt;
      c.lift += c.liftV * dt;

      c.pitchV += (-c.pitch * 330 - c.pitchV * 11 - push * 0.42) * dt;
      c.pitch += c.pitchV * dt;
      c.heaveV += (-c.heave * 420 - c.heaveV * 10 + rise * 11) * dt;
      c.heave = Math.max(-16, Math.min(9, c.heave + c.heaveV * dt));
      c.shake *= Math.exp(-dt * 5.2);
      if (
        Math.abs(c.pitchV) + Math.abs(c.heaveV) > 0.5 ||
        c.shake > 0.02 ||
        Math.abs(c.keyV) > 3 ||
        Math.abs(c.liftV) > 0.004 ||
        c.upAt < NEVER ||
        c.go < NEVER
      )
        busy = true;
    }
    if (comeBack && cars.every((c) => c.dx > AWAY - 40)) {
      comeBack = false;
      cars.forEach((c, i) => {
        c.dx = -AWAY + i * 60;
        c.v = 900;
        c.goal = 0;
        c.go = clock + 0.15 + i * 0.16;
      });
      raise(1.75);
    }
    if (!told && !comeBack && cars.every((c) => c.up && c.lift > 0.96)) {
      told = true;
      onUp();
    }
    return busy;
  }

  function tick(now: number) {
    frame = 0;
    if (!shown || document.hidden) return;
    const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016);
    last = now;
    let busy = false;
    for (let i = 0; i < 4; i++) busy = step(dt / 4) || busy;
    draw();
    if (busy) frame = requestAnimationFrame(tick);
  }
  const wake = () => {
    if (frame || !shown) return;
    last = 0;
    frame = requestAnimationFrame(tick);
  };
  const seen = new IntersectionObserver(([e]) => {
    shown = e.isIntersecting;
    wake();
  });
  seen.observe(svg);
  const onHidden = () => {
    if (!document.hidden) wake();
  };
  document.addEventListener("visibilitychange", onHidden);

  const finish = () => {
    for (const c of cars) Object.assign(c, fresh(0, 1));
    told = true;
    draw();
    onUp();
  };
  const wind = (c: (typeof cars)[number]) => {
    c.wound = 0;
    c.key = -24;
  };

  return {
    /** The short way in, from where the cars wait. */
    start: () => {
      if (calm) return finish();
      cars.forEach((c, i) => {
        wind(c);
        c.goal = 0;
        c.go = clock + 0.78 + i * 0.13;
      });
      raise(1.6);
      wake();
    },
    /** Off to the right, down with the podium, and in again from the left. */
    again: () => {
      if (comeBack || cars.some((c) => c.go < NEVER || c.upAt < NEVER)) return;
      told = false;
      if (calm) return finish();
      comeBack = true;
      cars.forEach((c, i) => {
        wind(c);
        c.goal = AWAY;
        c.go = clock + 0.78 + i * 0.1;
        c.up = true;
        c.upAt = clock + 0.3;
      });
      wake();
    },
    /** One car, for fun: a turn of the key and a hop. */
    tease: (i: number) => {
      const c = cars[i];
      if (calm || c.wound >= 0 || c.go < NEVER) return;
      wind(c);
      c.heaveV -= 60;
      wake();
    },
    destroy: () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      document.removeEventListener("visibilitychange", onHidden);
    },
  };
}

export type Motor = ReturnType<typeof createMotor>;
