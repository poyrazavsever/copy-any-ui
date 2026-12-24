type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  age: number;
  hue: number;
  wob: number;
  drop: boolean;
};

/** A small particle field on one canvas: sparks rise and curl, water drops fall. */
export function sparkField(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const list: Spark[] = [];
  let colours = ["", "", ""];
  let w = 0;
  let h = 0;
  const size = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(canvas);
    colours = ["--sec-flame", "--sec-core", "--sec-ice"].map((v) => css.getPropertyValue(v).trim());
  };
  size();
  const rand = (a: number, b: number) => a + Math.random() * (b - a);
  return {
    size,
    busy: () => list.length > 0,
    burst(x: number, y: number, n: number, power: number) {
      for (let i = 0; i < n; i++) {
        const a = rand(-Math.PI * 0.94, -Math.PI * 0.06);
        const v = rand(0.35, 1) * power;
        list.push({
          x: x + Math.cos(a) * 40,
          y: y + rand(-20, 30),
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v * 1.15,
          r: rand(3, 9),
          life: rand(0.8, 1.7),
          age: 0,
          hue: Math.random() < 0.6 ? 0 : 1,
          wob: rand(0, 6),
          drop: false,
        });
      }
    },
    ember(x: number, y: number) {
      list.push({
        x,
        y,
        vx: rand(-14, 14),
        vy: rand(-90, -50),
        r: rand(2.5, 5),
        life: rand(1.2, 2),
        age: 0,
        hue: 0,
        wob: rand(0, 6),
        drop: false,
      });
    },
    drip(x: number, y: number) {
      list.push({
        x,
        y,
        vx: rand(-10, 10),
        vy: rand(0, 40),
        r: rand(3, 6),
        life: 0.9,
        age: 0,
        hue: 2,
        wob: 0,
        drop: true,
      });
    },
    frame(dt: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.age += dt;
        if (p.age > p.life) {
          list.splice(i, 1);
          continue;
        }
        const drag = Math.exp(-dt * (p.drop ? 0.2 : 2.1));
        p.vx = p.vx * drag + (p.drop ? 0 : Math.sin(p.age * 6 + p.wob) * 90 * dt);
        p.vy = p.vy * drag + (p.drop ? 900 : -70) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const k = 1 - p.age / p.life;
        const r = p.r * Math.min(1, k * 1.8);
        const speed = Math.hypot(p.vx, p.vy);
        const long = 1 + Math.min(2.2, speed / 260);
        ctx.fillStyle = colours[p.hue];
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, r * long, r, Math.atan2(p.vy, p.vx), 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}
