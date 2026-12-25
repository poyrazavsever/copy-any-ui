/*
 * Every porthole is a small canvas; one loop moves the liquid in all of them. The liquid keeps a
 * tilt, a wave and a level, and the loop goes to sleep once all of it lies still.
 */

export type Goal = {
  /** Parts of a full tank, 0 to 1: in the tank, ordered but still on its way, and the order line. */
  level: number;
  coming: number;
  line: number;
  low: boolean;
};

type Cell = {
  canvas: HTMLCanvasElement;
  c: CanvasRenderingContext2D;
  goal: Goal;
  level: number;
  coming: number;
  heat: number;
  tilt: number;
  swing: number;
  wave: number;
  pour: number;
  seed: number;
};

export type Inks = Record<"liquid" | "deep" | "hot" | "hotDeep" | "glass" | "light", string>;

/** The drawing is 1.36 times the ring, so the glow of a low tank has room around it. */
export const ROOM = 1.36;

const circle = (c: CanvasRenderingContext2D, r: number) => {
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
};

/** The metal ring and the shine on its glass never change: they are painted once and reused. */
function porthole(size: number, inks: Inks) {
  const make = (paint: (c: CanvasRenderingContext2D, r: number) => void) => {
    const el = document.createElement("canvas");
    el.width = size;
    el.height = size;
    const c = el.getContext("2d");
    if (c) {
      c.translate(size / 2, size / 2);
      paint(c, size / 2 / ROOM);
    }
    return el;
  };
  const back = make((c, r) => {
    c.shadowColor = "#00201680";
    c.shadowBlur = r * 0.2;
    c.shadowOffsetY = r * 0.12;
    circle(c, r * 0.98);
    c.fillStyle = inks.glass;
    c.fill();
    c.shadowColor = "transparent";
    const g = c.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, "#00150e8c");
    g.addColorStop(0.6, "#00150e33");
    g.addColorStop(1, "#ffffff1f");
    c.fillStyle = g;
    c.fill();
  });
  const glow = make((c, r) => {
    const g = c.createRadialGradient(0, 0, r * 0.94, 0, 0, r * 1.34);
    g.addColorStop(0, inks.hot);
    g.addColorStop(0.35, `color-mix(in srgb, ${inks.hot} 42%, transparent)`);
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    circle(c, r * 1.35);
    c.fill();
  });
  const front = make((c, r) => {
    const ring = (from: number, to: number, fill: string | CanvasGradient) => {
      c.beginPath();
      c.arc(0, 0, from, 0, Math.PI * 2);
      c.arc(0, 0, to, 0, Math.PI * 2, true);
      c.fillStyle = fill;
      c.fill();
    };
    // Inner shadow, so the glass sits deep in the ring.
    const inner = c.createRadialGradient(0, r * 0.06, r * 0.6, 0, 0, r * 0.82);
    inner.addColorStop(0, "transparent");
    inner.addColorStop(1, "#00150e8c");
    circle(c, r * 0.82);
    c.fillStyle = inner;
    c.fill();

    const steel = c.createConicGradient(-Math.PI * 0.75, 0, 0);
    const stops: [number, string][] = [
      [0, "#ffffff"],
      [0.07, "#f1f7f3"],
      [0.19, "#93a59c"],
      [0.31, "#dce6e0"],
      [0.42, "#6d8178"],
      [0.53, "#b9c7c0"],
      [0.6, "#eef5f1"],
      [0.7, "#74887f"],
      [0.84, "#c3d0c9"],
      [0.94, "#8fa198"],
      [1, "#ffffff"],
    ];
    for (const [at, color] of stops) steel.addColorStop(at, color);
    ring(r, r * 0.8, steel);
    // A turned edge outside, a dark lip inside, and a thin bright line between them.
    const bevel = c.createLinearGradient(0, -r, 0, r);
    bevel.addColorStop(0, "#ffffff");
    bevel.addColorStop(0.5, "#ffffff00");
    bevel.addColorStop(1, "#0b2a2099");
    ring(r, r * 0.965, bevel);
    const lip = c.createLinearGradient(0, -r * 0.84, 0, r * 0.84);
    lip.addColorStop(0, "#0b2a20cc");
    lip.addColorStop(0.55, "#0b2a2066");
    lip.addColorStop(1, "#ffffffd9");
    ring(r * 0.838, r * 0.8, lip);

    // The window reflected in the glass.
    c.save();
    circle(c, r * 0.8);
    c.clip();
    const shine = c.createLinearGradient(0, -r * 0.8, 0, r * 0.1);
    shine.addColorStop(0, "#ffffff73");
    shine.addColorStop(1, "#ffffff0d");
    c.fillStyle = shine;
    c.beginPath();
    c.arc(0, 0, r * 0.73, Math.PI * 1.03, Math.PI * 1.74);
    c.quadraticCurveTo(-r * 0.12, -r * 0.46, -r * 0.73, -r * 0.07);
    c.fill();
    c.restore();
  });
  return { back, glow, front };
}

export function createPool(inks: Inks, calm: boolean) {
  const cells = new Map<string, Cell>();
  const still = new Map<number, ReturnType<typeof porthole>>();
  let frame = 0;
  let before = 0;
  let clock = 0;
  let awake = true;

  const paint = (cell: Cell) => {
    const { c, canvas } = cell;
    const size = canvas.width;
    if (!size) return;
    let art = still.get(size);
    if (!art) {
      art = porthole(size, inks);
      still.set(size, art);
    }
    const r = size / 2 / ROOM;
    const g = r * 0.81;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, size, size);
    if (cell.heat > 0.01) {
      c.globalAlpha = cell.heat;
      c.drawImage(art.glow, 0, 0);
      c.globalAlpha = 1;
    }
    c.drawImage(art.back, 0, 0);
    c.setTransform(1, 0, 0, 1, size / 2, size / 2);
    c.save();
    circle(c, g);
    c.clip();

    const top = (part: number) => g - part * 2 * g;
    const surface = (part: number, shift: number, lift: number) => {
      const y = top(part);
      // Waves need room: they flatten out against the bottom and the top of the glass.
      const room = Math.min(1, part * 7, (1 - part) * 7 + 0.15);
      c.beginPath();
      c.moveTo(-g, g + 2);
      for (let i = 0; i <= 28; i++) {
        const x = -1 + i / 14;
        const w =
          Math.sin(x * 4.2 + clock * 5.2 + shift + cell.seed) * 0.6 +
          Math.sin(x * 7.3 - clock * 6.7 + shift * 1.7) * 0.4;
        const drop =
          cell.pour > 0 ? Math.cos(x * 17 - clock * 19) * Math.exp(-x * x * 7) * 0.035 : 0;
        c.lineTo(x * g, y + (x * Math.tan(cell.tilt) + w * cell.wave + drop) * g * room - lift * g);
      }
      c.lineTo(g, g + 2);
      c.closePath();
    };

    if (cell.coming > 0.002) {
      const part = Math.min(cell.level + cell.coming, 1);
      surface(part, 2.4, 0);
      c.fillStyle = inks.liquid;
      c.globalAlpha = 0.5;
      c.fill();
      c.globalAlpha = 0.9;
      c.setLineDash([]);
      surface(part, 2.4, 0);
      c.save();
      c.clip();
      c.lineWidth = Math.max(1.5, r * 0.03);
      c.strokeStyle = inks.liquid;
      c.stroke();
      c.restore();
      c.globalAlpha = 1;
    }
    if (cell.pour > 0) {
      const y = top(Math.min(cell.level + cell.coming, 1));
      const wide = r * 0.075 * Math.min(1, cell.pour * 4, (1.7 - cell.pour) * 4);
      const sway = Math.sin(clock * 7) * r * 0.012;
      c.fillStyle = inks.liquid;
      c.beginPath();
      c.moveTo(-wide * 1.5, -g);
      c.quadraticCurveTo(-wide * 0.7 + sway, (y - g) / 2, -wide + sway, y + r * 0.05);
      c.lineTo(wide + sway, y + r * 0.05);
      c.quadraticCurveTo(wide * 0.7 + sway, (y - g) / 2, wide * 1.5, -g);
      c.fill();
    }
    if (cell.level > 0.001) {
      const body = c.createLinearGradient(0, top(cell.level), 0, g);
      const mix = (a: string, b: string) =>
        cell.heat < 0.01 ? a : `color-mix(in srgb, ${b} ${Math.round(cell.heat * 100)}%, ${a})`;
      body.addColorStop(0, mix(inks.liquid, inks.hot));
      body.addColorStop(1, mix(inks.deep, inks.hotDeep));
      // The far side of the surface shows as a paler band behind the near one.
      surface(cell.level, 1.6, 0.045);
      c.fillStyle = mix(inks.light, "#ffc4c4");
      c.fill();
      surface(cell.level, 0, 0);
      c.fillStyle = body;
      c.fill();
    }
    // Order line: two marks on the glass and a fine dotted line between them.
    const y = top(cell.goal.line);
    if (cell.goal.line > 0.01) {
      const half = Math.sqrt(Math.max(0, g * g - y * y));
      c.strokeStyle = "#ffffff";
      c.lineWidth = Math.max(1, r * 0.018);
      c.setLineDash([r * 0.02, r * 0.06]);
      c.globalAlpha = 0.75;
      c.beginPath();
      c.moveTo(-half, y);
      c.lineTo(half, y);
      c.stroke();
      c.setLineDash([]);
      c.globalAlpha = 1;
      c.lineWidth = Math.max(1.5, r * 0.032);
      c.beginPath();
      c.moveTo(-half, y);
      c.lineTo(-half + r * 0.13, y);
      c.moveTo(half - r * 0.13, y);
      c.lineTo(half, y);
      c.stroke();
    }
    c.restore();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(art.front, 0, 0);
  };

  const tick = (time: number) => {
    const dt = Math.min(0.034, Math.max(0.004, (time - before) / 1000));
    before = time;
    clock += dt;
    let busy = false;
    for (const cell of cells.values()) {
      const { goal } = cell;
      const step = 1 - Math.exp(-dt * 6);
      const moved = (goal.level - cell.level) * step;
      cell.level += moved;
      if (cell.pour > 0) {
        cell.pour = Math.max(0, cell.pour - dt);
        cell.coming = Math.min(goal.coming, cell.coming + (goal.coming * dt) / 1.5);
        cell.wave = Math.max(cell.wave, 0.035);
        cell.swing += Math.sin(clock * 9 + cell.seed) * dt * 1.6;
      } else cell.coming += (goal.coming - cell.coming) * step;
      cell.heat += ((goal.low ? 1 : 0) - cell.heat) * (1 - Math.exp(-dt * 5));
      cell.wave = Math.min(0.085, cell.wave + Math.abs(moved) * 0.5);
      cell.swing += (-cell.tilt * 62 - cell.swing * 1.5) * dt;
      cell.tilt = Math.max(-0.42, Math.min(0.42, cell.tilt + cell.swing * dt));
      cell.wave *= Math.exp(-dt / 1.9);
      const live =
        cell.wave > 0.0025 ||
        cell.pour > 0 ||
        Math.abs(cell.tilt) + Math.abs(cell.swing) * 0.1 > 0.003 ||
        Math.abs(goal.level - cell.level) > 0.001 ||
        Math.abs(goal.coming - cell.coming) > 0.001 ||
        Math.abs((goal.low ? 1 : 0) - cell.heat) > 0.01;
      if (live) busy = true;
      paint(cell);
    }
    frame = busy && awake && !document.hidden ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (calm) {
      for (const cell of cells.values()) {
        Object.assign(cell, {
          level: cell.goal.level,
          coming: cell.goal.coming,
          heat: cell.goal.low ? 1 : 0,
          wave: 0,
          tilt: 0,
          swing: 0,
          pour: 0,
        });
        paint(cell);
      }
      return;
    }
    if (frame || !awake || document.hidden) return;
    before = performance.now();
    frame = requestAnimationFrame(tick);
  };

  return {
    add(id: string, canvas: HTMLCanvasElement, goal: Goal, seed: number) {
      const c = canvas.getContext("2d");
      if (!c) return;
      cells.set(id, {
        canvas,
        c,
        goal,
        level: Math.min(1, goal.level + 0.14),
        coming: goal.coming,
        heat: 0,
        tilt: 0.16 * (seed % 2 ? 1 : -1),
        swing: 0,
        wave: 0.05,
        pour: 0,
        seed,
      });
    },
    aim(id: string, goal: Goal) {
      const cell = cells.get(id);
      if (cell) cell.goal = goal;
      wake();
    },
    /** Tips the whole rack one way, as if the day had been pushed along. */
    push(force: number) {
      for (const cell of cells.values()) cell.swing += force * (0.75 + (cell.seed % 5) * 0.1);
      wake();
    },
    nudge(id: string) {
      const cell = cells.get(id);
      if (!cell || Math.abs(cell.swing) > 0.8) return;
      cell.swing += 1;
      cell.wave = Math.max(cell.wave, 0.03);
      wake();
    },
    pour(id: string) {
      const cell = cells.get(id);
      if (cell && !calm) cell.pour = 1.7;
      wake();
    },
    fit() {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      for (const cell of cells.values()) {
        const size = Math.round(cell.canvas.clientWidth * ratio);
        if (size === cell.canvas.width) continue;
        cell.canvas.width = size;
        cell.canvas.height = size;
      }
      for (const cell of cells.values()) paint(cell);
      wake();
    },
    see(on: boolean) {
      awake = on;
      wake();
    },
    wake,
    stop() {
      cancelAnimationFrame(frame);
      cells.clear();
    },
  };
}
