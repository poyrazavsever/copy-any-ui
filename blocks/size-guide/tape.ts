/* The tape measure. The part round the garment slides with the number; the loose end is a chain of points
   (Verlet integration) with a stiffness of its own, so it swings, sags and bends like woven tape. */

export type Place = {
  /** Centre line of the garment, its half width and the height of the tape, in pixels of the canvas. */
  x: number;
  half: number;
  y: number;
};

export type Tape = {
  set: (body: number, hurry?: boolean) => void;
  put: (p: Place) => void;
  unit: (inches: boolean) => void;
  resize: () => void;
  stop: () => void;
};

type Dot = { x: number; y: number; px: number; py: number };

const LENGTH = 150;
const DOTS = 30;

export function makeTape(
  canvas: HTMLCanvasElement,
  grip: HTMLElement,
  options: {
    calm: () => boolean;
    limits: () => [number, number];
    pull: (body: number) => void;
  },
): Tape {
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;
  const css = getComputedStyle(canvas);
  const read = (name: string) => css.getPropertyValue(name).trim();
  const colours = {
    tape: read("--sec-tape"),
    edge: read("--sec-tape-edge"),
    ink: read("--sec-fg"),
    brass: read("--sec-brass"),
    light: read("--sec-brass-light"),
  };
  const font = read("--font-body") || css.fontFamily;

  let W = 0;
  let H = 0;
  let cm = 10;
  let fat = 27;
  let place: Place = { x: 0, half: 100, y: 100 };
  let goal: Place = place;
  let body = 97;
  let want = 97;
  let inches = false;
  let raf = 0;
  let last = 0;
  let quiet = 0;
  let visible = true;
  let held: { r: number; from: number } | null = null;
  const hand = { x: 0, y: 0 };
  /** True while the loose end travels back to the place where it hangs well. */
  let homing = false;
  const dots: Dot[] = Array.from({ length: DOTS }, () => ({ x: 0, y: 0, px: 0, py: 0 }));

  const brass = () => place.x + place.half * 0.16;
  const sag = (x: number) => {
    const u = (x - place.x) / place.half;
    return place.y + fat * 0.42 * (1 - u * u);
  };
  const tail = () => (LENGTH - body) * cm;
  const root = () => {
    const x = brass() + 4;
    return { x, y: sag(x) };
  };

  const home = () => {
    const r = root();
    const small = W < 560;
    return {
      x: Math.min(W - fat * 1.6, r.x + tail() * (small ? 0.42 : 0.62)),
      y: r.y + tail() * (small ? 0.42 : 0.2),
    };
  };

  const reach = () => {
    /* The hand can never be further away than the tape is long, nor leave the sheet. */
    const r = root();
    hand.x = Math.max(fat, Math.min(W - fat, hand.x));
    hand.y = Math.max(fat, Math.min(H - fat, hand.y));
    const dx = hand.x - r.x;
    const dy = hand.y - r.y;
    const d = Math.hypot(dx, dy) || 1;
    const most = tail() * 0.985;
    /* Woven tape pushes back before it folds up into a knot. */
    const least = held ? tail() * 0.42 : 0;
    if (d < least) {
      hand.x = r.x + (dx / d) * least;
      hand.y = r.y + (dy / d) * least;
    }
    if (d > most) {
      hand.x = r.x + (dx / d) * most;
      hand.y = r.y + (dy / d) * most;
    }
  };

  const lay = () => {
    const r = root();
    for (let i = 0; i < DOTS; i++) {
      const t = i / (DOTS - 1);
      const d = dots[i];
      d.x = d.px = r.x + (hand.x - r.x) * t;
      d.y = d.py = r.y + (hand.y - r.y) * t + Math.sin(Math.PI * t) * 60;
    }
  };

  const swing = (dt: number, rounds = 26) => {
    const r = root();
    const link = tail() / (DOTS - 1);
    const pull = 2100 * dt * dt;
    for (const d of dots) {
      const vx = (d.x - d.px) * 0.972;
      const vy = (d.y - d.py) * 0.972;
      d.px = d.x;
      d.py = d.y;
      d.x += vx;
      d.y += vy + pull;
    }
    for (let k = 0; k < rounds; k++) {
      dots[0].x = r.x;
      dots[0].y = r.y;
      /* The tape leaves the brass end flat before it may fall. */
      dots[1].x += (r.x + link * 0.94 - dots[1].x) * 0.6;
      dots[1].y += (r.y + link * 0.34 - dots[1].y) * 0.6;
      dots[DOTS - 1].x = hand.x;
      dots[DOTS - 1].y = hand.y;
      for (let i = 1; i < DOTS; i++) {
        const a = dots[i - 1];
        const b = dots[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const f = ((d - link) / d) * 0.5;
        a.x += dx * f;
        a.y += dy * f;
        b.x -= dx * f;
        b.y -= dy * f;
      }
      /* Woven tape does not fold sharply: every third point keeps its distance. */
      for (let i = 3; i < DOTS; i++) {
        const a = dots[i - 3];
        const b = dots[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const least = link * 2.72;
        if (d >= least) continue;
        const f = ((d - least) / d) * 0.24;
        a.x += dx * f;
        a.y += dy * f;
        b.x -= dx * f;
        b.y -= dy * f;
      }
      for (const d of dots) d.y = Math.min(d.y, H - fat * 0.7);
    }
  };

  /** Draws marks along a line of points. `s` gives the reading at a distance along it. */
  const ribbon = (line: [number, number][], s0: number, dir: number, shade: boolean) => {
    const far = [0];
    for (let i = 1; i < line.length; i++) {
      far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    }
    const total = far[far.length - 1];
    const path = () => {
      g.beginPath();
      g.moveTo(line[0][0], line[0][1]);
      for (let i = 1; i < line.length - 1; i++) {
        const [x, y] = line[i];
        const [nx, ny] = line[i + 1];
        g.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
      }
      const e = line[line.length - 1];
      g.lineTo(e[0], e[1]);
    };
    g.lineCap = "butt";
    g.lineJoin = "round";
    if (shade) {
      g.save();
      g.translate(5, 9);
      g.globalAlpha = 0.13;
      g.strokeStyle = colours.ink;
      g.lineWidth = fat;
      path();
      g.stroke();
      g.restore();
    }
    path();
    g.strokeStyle = colours.edge;
    g.lineWidth = fat;
    g.stroke();
    g.strokeStyle = colours.tape;
    g.lineWidth = fat - 3;
    g.stroke();

    const step = inches ? cm * 2.54 : cm;
    const fine = inches ? 2 : 1;
    const first = Math.ceil((s0 * fine) / (inches ? 2.54 : 1) - 1e-6);
    let at = 0;
    g.fillStyle = colours.ink;
    g.strokeStyle = colours.ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `600 ${Math.round(fat * 0.52)}px ${font}`;
    for (let k = first; ; k++) {
      const mark = k / fine;
      const d = (mark * (inches ? 2.54 : 1) - s0) * cm * dir;
      if (d > total) break;
      if (d < 0) continue;
      while (at < far.length - 2 && far[at + 1] < d) at++;
      const t = (d - far[at]) / (far[at + 1] - far[at] || 1);
      const [ax, ay] = line[at];
      const [bx, by] = line[at + 1];
      g.save();
      g.translate(ax + (bx - ax) * t, ay + (by - ay) * t);
      g.rotate(Math.atan2(by - ay, bx - ax));
      const whole = mark % 1 === 0;
      const big = inches ? whole : mark % 5 === 0;
      const long = big ? 0.3 : 0.2;
      g.globalAlpha = big ? 1 : 0.62;
      g.fillRect(-0.6, -fat / 2 + 1.5, 1.2, fat * long);
      if (big && mark > 0 && d > step * 0.6 && d < total - step * 0.6) {
        g.globalAlpha = 1;
        g.fillText(String(mark), 0, fat * 0.12);
      }
      g.restore();
    }
  };

  const draw = () => {
    g.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    g.clearRect(0, 0, W, H);
    const bx = brass();
    const r = root();

    ribbon(
      [[r.x, r.y], ...dots.slice(1).map((d) => [d.x, d.y] as [number, number])],
      body,
      1,
      true,
    );

    /* Round the garment: from behind on the left up to the brass end, and on from there to the right. */
    const arc = (a: number, b: number) =>
      Array.from({ length: 15 }, (_, i) => {
        const x = a + ((b - a) * i) / 14;
        return [x, sag(x)] as [number, number];
      });
    const left = place.x - place.half;
    const right = place.x + place.half;
    ribbon(arc(bx, right), 0, 1, true);
    ribbon(arc(left, bx + 1), body - (bx - left) / cm, 1, true);
    /* It turns away from the light where it goes behind the cloth. */
    for (const [x, d] of [
      [left, 1],
      [right, -1],
    ]) {
      const f = g.createLinearGradient(x, 0, x + d * fat * 1.1, 0);
      f.addColorStop(0, "rgba(58,32,12,0.42)");
      f.addColorStop(1, "rgba(58,32,12,0)");
      g.fillStyle = f;
      g.fillRect(Math.min(x, x + d * fat * 1.1), sag(x) - fat / 2 - 1, fat * 1.1, fat + 7);
    }

    /* The brass end. */
    const y = sag(bx);
    const bw = fat * 0.62;
    const bh = fat + 7;
    g.save();
    g.translate(bx, y);
    g.fillStyle = "rgba(58,32,12,0.25)";
    g.fillRect(1, -bh / 2 + 4, bw, bh);
    const metal = g.createLinearGradient(0, -bh / 2, 0, bh / 2);
    metal.addColorStop(0, colours.brass);
    metal.addColorStop(0.3, colours.light);
    metal.addColorStop(0.52, colours.brass);
    metal.addColorStop(1, colours.brass);
    g.fillStyle = metal;
    g.beginPath();
    g.roundRect(0, -bh / 2, bw, bh, 2.5);
    g.fill();
    g.fillStyle = colours.ink;
    g.fillRect(0, -bh / 2 - 9, 1.6, bh + 18);
    g.beginPath();
    g.arc(bw * 0.58, 0, 1.9, 0, 7);
    g.fill();
    g.restore();

    const e = dots[DOTS - 1];
    const f = dots[DOTS - 3];
    const turn = Math.atan2(e.y - f.y, e.x - f.x);
    grip.style.transform = `translate(${e.x.toFixed(1)}px, ${e.y.toFixed(1)}px) rotate(${turn.toFixed(3)}rad)`;
  };

  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
    last = now;
    const ease = 1 - Math.exp(-dt * (held ? 30 : 9));
    body += (want - body) * ease;
    const soft = 1 - Math.exp(-dt * 10);
    place = {
      x: place.x + (goal.x - place.x) * soft,
      half: place.half + (goal.half - place.half) * soft,
      y: place.y + (goal.y - place.y) * soft,
    };
    if (homing && !held) {
      const h = home();
      const slow = 1 - Math.exp(-dt * 5);
      hand.x += (h.x - hand.x) * slow;
      hand.y += (h.y - hand.y) * slow;
      if (Math.hypot(h.x - hand.x, h.y - hand.y) < 0.5) homing = false;
    }
    reach();
    /* Two fixed half steps keep the chain steady at any frame rate. */
    swing(0.0083, 20);
    swing(0.0083, 20);
    draw();
    let move =
      Math.abs(want - body) * 6 + Math.abs(goal.half - place.half) + Math.abs(goal.y - place.y);
    for (const d of dots) move = Math.max(move, Math.hypot(d.x - d.px, d.y - d.py) * 2.2);
    quiet = move < 0.32 && !held ? quiet + 1 : 0;
    if (quiet < 14 && visible && !document.hidden) raf = requestAnimationFrame(tick);
    else last = 0;
  };

  const settle = () => {
    /* Straight to the resting curve, without showing the way there. */
    body = want;
    place = goal;
    if (homing) {
      Object.assign(hand, home());
      homing = false;
    }
    reach();
    lay();
    for (let i = 0; i < 260; i++) swing(0.012, 14);
    draw();
  };

  const go = () => {
    quiet = 0;
    if (options.calm()) settle();
    else if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick);
  };

  const spot = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top };
  };
  const down = (e: PointerEvent) => {
    if (e.button) return;
    grip.setPointerCapture(e.pointerId);
    const p = spot(e);
    const r = root();
    homing = false;
    held = { r: Math.hypot(p.x - r.x, p.y - r.y), from: want };
    grip.dataset.held = "true";
    go();
  };
  const move = (e: PointerEvent) => {
    if (!held) return;
    const p = spot(e);
    const r = root();
    const [low, high] = options.limits();
    want = Math.max(
      low,
      Math.min(high, held.from - (Math.hypot(p.x - r.x, p.y - r.y) - held.r) / cm),
    );
    hand.x = p.x;
    hand.y = p.y;
    options.pull(Math.round(want));
    go();
  };
  const up = () => {
    if (!held) return;
    held = null;
    want = Math.round(want);
    /* Let go too close to the brass end and the tape would tie itself in a knot. */
    const r = root();
    homing = Math.hypot(hand.x - r.x, hand.y - r.y) < tail() * 0.5 || hand.y < r.y || hand.x < r.x;
    delete grip.dataset.held;
    go();
  };
  grip.addEventListener("pointerdown", down);
  grip.addEventListener("pointermove", move);
  grip.addEventListener("pointerup", up);
  grip.addEventListener("pointercancel", up);
  const see = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) go();
  });
  see.observe(canvas);
  document.addEventListener("visibilitychange", go);

  let born = false;
  return {
    set(v) {
      if (held) return;
      want = v;
      if (born) go();
    },
    unit(v) {
      inches = v;
      if (born) go();
    },
    put(p) {
      if (Math.abs(p.y - goal.y) > fat * 2) homing = true;
      goal = p;
      if (born) go();
    },
    resize() {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      const dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const small = W < 560;
      cm = small ? 6.6 : Math.max(8, Math.min(17, W / 95));
      fat = small ? 21 : Math.max(24, Math.min(46, W / 35));
      grip.style.setProperty("--fat", `${fat}px`);
      place = goal;
      body = want;
      Object.assign(hand, home());
      settle();
      born = true;
      canvas.dataset.ready = "true";
    },
    stop() {
      cancelAnimationFrame(raf);
      see.disconnect();
      document.removeEventListener("visibilitychange", go);
      grip.removeEventListener("pointerdown", down);
      grip.removeEventListener("pointermove", move);
      grip.removeEventListener("pointerup", up);
      grip.removeEventListener("pointercancel", up);
    },
  };
}
