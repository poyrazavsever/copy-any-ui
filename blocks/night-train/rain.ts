/* Rain on a moving window: drops land, grow by what they run into, let go and stream back with the wind. */

type Drop = {
  x: number;
  y: number;
  r: number;
  v: number;
  run: boolean;
  long: number;
  hold: number;
};
const MOST = 420;

export function makeRain(aspect: number) {
  let drops: Drop[] = [];
  let wide = aspect;
  let owed = 0;
  let seed = 7;
  /* Always the same rain, so that a picture can be repeated. */
  const luck = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const fresh = (x = luck() * wide, y = luck(), r = 0.0035 + 0.0085 * luck() ** 3): Drop => ({
    x,
    y,
    r,
    v: 0,
    run: false,
    long: 1,
    hold: 0.011 + 0.006 * luck(),
  });
  const data = new Float32Array(MOST * 4);

  return {
    fit(a: number) {
      wide = a;
    },
    /** `amount` 0 to 1, `speed` of the train 0 to 1. The land moves to the left, so does the water. */
    step(dt: number, amount: number, speed: number) {
      owed += amount * 95 * dt;
      while (owed > 1) {
        owed--;
        if (drops.length < MOST) drops.push(fresh());
      }
      const wind = [-0.55 * speed, -0.32];
      const add: Drop[] = [];
      for (const d of drops) {
        if (!d.run) {
          d.r += dt * 0.0006 * amount;
          if (amount < 0.05) d.r -= dt * 0.006;
          if (d.r > d.hold) {
            d.run = true;
            d.v = 0.05;
          }
          continue;
        }
        /* Big drops run fast, and now and then one sticks for a moment. */
        const wish = (0.25 + d.r * 42) * (0.35 + 0.65 * luck());
        d.v += (wish - d.v) * Math.min(1, dt * 7);
        const [dx, dy] = [wind[0] * d.v * dt, wind[1] * d.v * dt];
        d.x += dx;
        d.y += dy + (luck() - 0.5) * 0.0011;
        d.long = 1 + Math.min(2.4, d.v * 1.7);
        d.r -= Math.hypot(dx, dy) * 0.0105;
        if (luck() < dt * 24 * d.v && drops.length + add.length < MOST)
          add.push(fresh(d.x - dx * 3, d.y - dy * 3, d.r * (0.16 + 0.24 * luck())));
        if (d.r < 0.0045) {
          d.run = false;
          d.long = 1;
          d.hold = d.r + 0.008;
        }
      }
      const runners = drops.filter((d) => d.run);
      for (const a of runners)
        for (const b of drops) {
          if (a === b || b.r <= 0) continue;
          const near = a.r + b.r;
          if (Math.abs(a.x - b.x) < near && Math.abs(a.y - b.y) < near && b.r < a.r) {
            a.r = Math.min(0.021, Math.cbrt(a.r ** 3 + b.r ** 3));
            b.r = 0;
          }
        }
      drops = drops.filter((d) => d.r > 0.0012 && d.x > -0.05 && d.y > -0.05).concat(add);
    },
    data() {
      drops.forEach((d, i) => {
        data.set([d.x, d.y, d.r, d.long], i * 4);
      });
      return { data, count: drops.length };
    },
    dry() {
      drops = [];
    },
    get wet() {
      return drops.length > 0;
    },
  };
}
