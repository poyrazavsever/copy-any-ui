/*
 * The theatre behind the front: paper sheets on rails, one behind the other, seen by an eye that
 * moves a little with the pointer. All lengths are in units of the drawings (1800 by 1000).
 * Two ways to show it: WebGL with real light and shadow between the sheets, or plain pictures in 3D.
 */
import { flatPainter } from "./painter-flat";
import { glPainter } from "./painter-gl";
import { EYE, type Light, type Painter, type Sheet } from "./rail";
import { type SetId, sets } from "./story";

const AWAY = 1900;

export interface StageOptions {
  flat: HTMLElement;
  canvas: HTMLCanvasElement;
  first: SetId;
  calm: boolean;
  onStop: (force: number, side: number) => void;
}

export function createStage({ flat, canvas, first, calm, onStop }: StageOptions) {
  let painter: Painter = flatPainter(flat, first);
  let current = first;
  let wanted = first;
  let turn = 1;
  let sheets: Sheet[] = place(first, 0, 0);
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const light: Light = {
    room: [...sets[first].room],
    lamp: [...sets[first].lamp],
    at: [...sets[first].at],
  };
  const halo: Record<string, number> = { [first]: 1 };
  let clock = 0;
  let pace = 1;
  let awake = performance.now();
  let last = 0;
  let frame = 0;
  let shown = true;
  let gone = false;

  function place(set: SetId, from: number, order: number): Sheet[] {
    return sets[set].layers.map((layer, i) => ({
      layer,
      set,
      back: i === 0,
      turn: order,
      x: from ? (i % 2 ? AWAY : -AWAY) : 0,
      v: 0,
      goal: 0,
      wait: from * (0.05 + i * 0.085),
      lean: 0,
      leanV: 0,
      m: [1, 0, 0, 1, 0, 0],
    }));
  }

  /** Moves everything on by dt seconds. True while something still has to settle. */
  function step(dt: number) {
    let busy = false;
    const front = sheets.find((s) => s.back && s.set === current);
    const home = !front || (Math.abs(front.x) < 1 && front.wait <= 0);
    for (const s of sheets) {
      if (s.wait > 0) {
        s.wait -= dt;
        busy = true;
        continue;
      }
      const pull = (s.goal - s.x) * 58 - s.v * 8.5;
      const before = s.x - s.goal;
      s.v += pull * dt;
      s.x += s.v * dt;
      const after = s.x - s.goal;
      // The rail ends here: the sheet knocks against the stop and its top swings on.
      if (s.goal === 0 && before * after < 0) {
        const hit = Math.min(1, Math.abs(s.v) / 2600);
        if (hit > 0.04) onStop(hit, s.layer.depth / 620 - 0.5);
        s.leanV += Math.sign(s.v) * hit * 1.5;
        s.v *= -0.16;
        s.x = 0;
      }
      s.leanV += (-s.lean * 190 - s.leanV * 6.2) * dt - s.v * dt * 0.0011;
      s.lean += s.leanV * dt;
      if (Math.abs(s.v) > 0.6 || Math.abs(after) > 0.4 || Math.abs(s.leanV) > 0.002) busy = true;
      else if (s.goal === 0) {
        s.x = 0;
        s.v = 0;
      }
    }
    sheets = sheets.filter((s) => {
      if (s.set === current) return true;
      if (s.back && front && s.turn < front.turn) return !home;
      return Math.abs(s.x) < AWAY - 60 || s.goal === 0;
    });

    const near = 1 - Math.exp(-dt * 5);
    look.x += (look.tx - look.x) * near;
    look.y += (look.ty - look.y) * near;
    if (Math.abs(look.tx - look.x) + Math.abs(look.ty - look.y) > 0.002) busy = true;
    const to = sets[current];
    const ease = 1 - Math.exp(-dt * 3.4);
    for (const k of ["room", "lamp", "at"] as const)
      light[k].forEach((v, i) => {
        light[k][i] = v + (to[k][i] - v) * ease;
      });
    for (const id of Object.keys(sets)) {
      const goal = id === current && home ? 1 : 0;
      const v = halo[id] ?? 0;
      halo[id] = v + (goal - v) * (1 - Math.exp(-dt * (goal ? 4 : 9)));
      if (Math.abs(goal - halo[id]) > 0.01) busy = true;
    }
    return busy;
  }

  function pose() {
    for (const s of sheets) {
      const { rock, turn: spin } = s.layer;
      let angle = 0;
      let at: [number, number] = [0, 0];
      let lift = 0;
      if (rock) {
        const t = (clock / rock.every) * Math.PI * 2;
        angle = rock.by * Math.sin(t);
        lift = (rock.lift ?? 0) * Math.sin(t * 0.5 + 0.8);
        at = rock.at;
      }
      if (spin) {
        // Gears are driven: they also turn with the sheet as it runs along its rail.
        angle = spin.by * clock + s.x * 0.06;
        at = spin.at;
      }
      const r = (angle * Math.PI) / 180;
      const c = Math.cos(r);
      const n = Math.sin(r);
      const e = at[0] - c * at[0] + n * at[1];
      const f = at[1] - n * at[0] - c * at[1] + lift;
      // The lean shears the sheet about the slot it stands in, at y 1000.
      const k = -s.lean;
      s.m = [c + k * n, n, -n + k * c, c, e + k * (f - 1000) + s.x, f];
    }
    sheets.sort(
      (a, b) =>
        (b.back ? 1000 : b.layer.depth) - (a.back ? 1000 : a.layer.depth) || a.turn - b.turn,
    );
  }

  function draw() {
    pose();
    painter.draw({
      sheets,
      eye: { x: EYE.x + look.x * 210, y: EYE.y + look.y * 70 },
      light,
      halo,
    });
  }

  function tick(now: number) {
    frame = 0;
    if (gone || !shown || document.hidden) return;
    const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016);
    last = now;
    const busy = step(dt / 2) || step(dt / 2);
    // Water and gears keep going for a while after the last touch, then come to rest.
    const rest = calm || now - awake > 24000;
    pace += ((rest ? 0 : 1) - pace) * (1 - Math.exp(-dt * 1.4));
    if (!calm) clock += dt * pace;
    draw();
    if (busy || (!calm && pace > 0.02)) frame = requestAnimationFrame(tick);
    else last = 0;
  }

  const wake = () => {
    awake = performance.now();
    if (!frame && shown && !gone) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  };

  async function show(set: SetId) {
    wanted = set;
    if (set === current) return;
    await painter.ready(set);
    if (gone || wanted !== set || set === current) return;
    current = set;
    if (calm) {
      sheets = place(set, 0, turn++);
      for (let i = 0; i < 200; i++) step(0.03);
      draw();
      return;
    }
    const here = sheets.filter((s) => s.set === set);
    const back = here.find((s) => s.back);
    for (const s of sheets) {
      if (s.set === set) {
        s.goal = 0;
        s.wait = 0;
      } else if (!s.back || (back && s.turn > back.turn)) {
        const i = sets[s.set].layers.indexOf(s.layer);
        s.goal = i % 2 ? -AWAY * 1.08 : AWAY * 1.08;
        s.wait = s.wait > 0 ? 0 : (sets[s.set].layers.length - 1 - i) * 0.05;
      }
    }
    const fresh = place(set, 1, turn++);
    sheets.push(...fresh.filter((f) => !here.some((h) => h.layer.id === f.layer.id)));
    wake();
  }

  const seen = new IntersectionObserver(([e]) => {
    shown = e.isIntersecting;
    if (shown) wake();
  });
  seen.observe(flat);
  const onHidden = () => !document.hidden && wake();
  document.addEventListener("visibilitychange", onHidden);
  const sized = new ResizeObserver(() => {
    painter.resize();
    draw();
    wake();
  });
  sized.observe(flat);

  // The drawn pictures are on screen from the start; the lit version takes over once it is ready.
  const giveUp = () => {
    if (gone) return;
    painter.destroy();
    canvas.removeAttribute("data-live");
    painter = flatPainter(flat, current);
    painter.ready(current).then(wake);
  };
  glPainter(canvas, flat, giveUp).then(async (lit) => {
    if (!lit) return;
    await lit.ready(current);
    if (gone) return lit.destroy();
    painter = lit;
    draw();
    canvas.setAttribute("data-live", "");
    wake();
    for (const id of ["rock", "whale", "works"] as const) {
      await new Promise((r) => setTimeout(r, 260));
      if (gone) return;
      await lit.ready(id);
    }
  });
  wake();

  return {
    show,
    wake,
    look: (x: number, y: number) => {
      if (calm) return;
      look.tx = Math.max(-1, Math.min(1, x));
      look.ty = Math.max(-1, Math.min(1, y));
      wake();
    },
    destroy: () => {
      gone = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      document.removeEventListener("visibilitychange", onHidden);
      painter.destroy();
    },
  };
}

export type Stage = ReturnType<typeof createStage>;
