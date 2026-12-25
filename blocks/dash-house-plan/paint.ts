import { everyone, GROUND, HOUSE, people, place, seats, trees, walls } from "./plan";

/*
 * Paints the house once: one picture with the bare colours of everything, one with its height in
 * grey (white is 6 metres). The light is not in here, it is worked out on the graphics card.
 */

export const TALL = 6;
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

function dice(seed: number) {
  let n = seed;
  return () => {
    n = (n * 1664525 + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
const grey = (metres: number) => {
  const v = Math.round((metres / TALL) * 255);
  return `rgb(${v},${v},${v})`;
};

function sheet(scale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(GROUND.w * scale);
  canvas.height = Math.round(GROUND.h * scale);
  const c = canvas.getContext("2d") as CanvasRenderingContext2D;
  c.scale(canvas.width / GROUND.w, canvas.height / GROUND.h);
  c.translate(-GROUND.x, -GROUND.y);
  return c;
}

export type Painted = { top: HTMLCanvasElement; high: HTMLCanvasElement; cast: HTMLCanvasElement };

export function paintHouse(sharp: number): Painted {
  const top = sheet(sharp);
  const high = sheet(36);
  high.fillStyle = "#000";
  high.fillRect(GROUND.x, GROUND.y, GROUND.w, GROUND.h);

  /** Draws the same shape into the colours and into the heights. */
  const box = (x: number, y: number, w: number, h: number, color: string, z = 0, r = 0) => {
    for (const [c, fill] of [
      [top, color],
      [high, z ? grey(z) : ""],
    ] as const) {
      if (!fill) continue;
      c.fillStyle = fill;
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    }
  };
  const disc = (x: number, y: number, r: number, color: string, z = 0) =>
    box(x - r, y - r, r * 2, r * 2, color, z, r);
  const turned = (x: number, y: number, face: number, draw: () => void) => {
    for (const c of [top, high]) {
      c.save();
      c.translate(x, y);
      c.rotate(face * DEG);
    }
    draw();
    top.restore();
    high.restore();
  };

  garden(top, box);
  floors(top);
  const plant = (x: number, y: number, r: number, seed: number) => {
    disc(x, y, r * 0.55, "#c9775a", 0.5);
    const roll = dice(seed);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * TAU + roll();
      const l = r * (0.75 + roll() * 0.45);
      top.save();
      top.translate(x, y);
      top.rotate(a);
      top.fillStyle = ["#3f8a63", "#5aa676", "#2f7054"][i % 3];
      top.beginPath();
      top.ellipse(l * 0.55, 0, l * 0.55, r * 0.19, 0, 0, TAU);
      top.fill();
      top.restore();
    }
    high.fillStyle = grey(1.1);
    high.beginPath();
    high.arc(x, y, r * 0.8, 0, TAU);
    high.fill();
  };

  // Long room: a sideboard, a bench of plants, a rug to wait on.
  box(10.36, 0.5, 0.42, 3.1, "#8d6a4a", 0.85, 0.04);
  for (let i = 0; i < 4; i++)
    box(
      10.44,
      0.62 + i * 0.76,
      0.26,
      0.6,
      ["#e2d8c0", "#d9694f", "#dcc074", "#6d9b98"][i],
      0.95,
      0.03,
    );
  plant(0.72, 4.5, 0.5, 3);
  plant(3.75, 0.72, 0.36, 5);
  plant(7.02, 3.35, 0.42, 6);
  plant(10.5, 4.55, 0.4, 8);

  // Reading room: books along the wall, a rug, an armchair.
  shelf(top, box, 19.4, 0.4, 0.42, 4.5);
  box(12.65, 2.15, 4.6, 2.42, "#c56a4e", 0, 0.08);
  top.strokeStyle = "#e9c9a4";
  top.lineWidth = 0.05;
  top.strokeRect(12.83, 2.33, 4.24, 2.06);
  armchair(box, turned, 18.5, 4.2, -35);
  plant(11.55, 4.5, 0.42, 12);
  disc(18.55, 2.9, 0.27, "#dfd6c2", 0.5);

  // Hall: a counter to sign in, coats, a runner.
  box(3.2, 5.62, 2.9, 0.56, "#3f7f80", 0, 0.05);
  box(8.4, 5.62, 2.9, 0.56, "#3f7f80", 0, 0.05);
  plant(19.35, 5.9, 0.4, 14);

  // Kitchen: worktop along two walls, a long table with stools, a sofa by the yard.
  box(0.13, 7.1, 0.66, 5.37, "#e8e2d2", 0.92, 0);
  box(0.13, 11.81, 3.7, 0.66, "#e8e2d2", 0.92, 0);
  box(0.28, 8.1, 0.38, 0.62, "#9fb0ae", 0.86, 0.06);
  box(0.24, 10, 0.44, 0.74, "#2f4346", 0.93, 0.04);
  for (let i = 0; i < 4; i++) {
    top.strokeStyle = "#8fa5a4";
    top.lineWidth = 0.02;
    top.beginPath();
    top.arc(0.36 + (i % 2) * 0.2, 10.2 + Math.floor(i / 2) * 0.34, 0.08, 0, TAU);
    top.stroke();
  }
  disc(1.3, 12.14, 0.16, "#d9694f", 1.1);
  disc(1.75, 12.18, 0.12, "#dcc074", 1.05);
  box(2.35, 11.97, 0.5, 0.34, "#b07d50", 0.96, 0.04);
  for (let i = 0; i < 4; i++) {
    disc(2.65 + i * 0.84, 8.87, 0.2, "#c99a68", 0.46);
    disc(2.65 + i * 0.84, 10.53, 0.2, "#c99a68", 0.46);
  }
  box(2.2, 9.2, 3.4, 1, "#a87548", 0.74, 0.12);
  grain(top, 2.2, 9.2, 3.4, 1, "#7d5230");
  disc(3.3, 9.72, 0.2, "#e6dcc6", 0.8);
  for (const [x, y, c] of [
    [3.24, 9.66, "#d9694f"],
    [3.36, 9.76, "#dcae45"],
    [3.27, 9.8, "#6f9a6a"],
  ] as const)
    disc(x, y, 0.07, c, 0.86);
  disc(4.7, 9.5, 0.07, "#f1ead9", 0.82);
  disc(4.95, 9.95, 0.07, "#6d9b98", 0.82);
  sofa(box, 6.35, 7.0, 0.8, 0.1);
  plant(6.75, 11.95, 0.48, 21);

  // Workshop: a cutting table and paper on the wall side.
  box(12.95, 10.05, 2.35, 0.5, "#8d6a4a", 0.9, 0.03);
  box(13.1, 10.13, 0.7, 0.34, "#f0ead9", 0.92);
  box(13.95, 10.16, 0.5, 0.3, "#d9694f", 0.92);
  box(14.6, 10.13, 0.55, 0.34, "#dcc074", 0.92);
  plant(19.4, 10.35, 0.42, 25);
  plant(16.3, 12.05, 0.3, 27);

  // The yard: a round bench under the tree.
  disc(10, 9.9, 1.5, "#8d6a4a", 0.45);
  top.strokeStyle = "#5f452f";
  top.lineWidth = 0.025;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * TAU;
    top.beginPath();
    top.moveTo(10 + Math.cos(a) * 1.1, 9.9 + Math.sin(a) * 1.1);
    top.lineTo(10 + Math.cos(a) * 1.5, 9.9 + Math.sin(a) * 1.5);
    top.stroke();
  }
  disc(10, 9.9, 1.1, "#24423a", 0.3);

  for (const seat of seats) {
    if (seat.round) {
      disc(seat.x, seat.y, 0.78, "#d8c7a6", 0.74);
      top.strokeStyle = "#bfa980";
      top.lineWidth = 0.03;
      top.beginPath();
      top.arc(seat.x, seat.y, 0.7, 0, TAU);
      top.stroke();
      continue;
    }
    turned(seat.x, seat.y, seat.face, () => {
      box(-0.8, -0.38, 1.6, 0.76, "#dccbaa", 0.74, 0.05);
      grain(top, -0.8, -0.38, 1.6, 0.76, "#bba37a");
      box(0.42, -0.26, 0.24, 0.32, "#f3eee1", 0.76, 0.01);
      box(
        0.47,
        -0.2,
        0.22,
        0.3,
        ["#6d9b98", "#d9694f", "#dcae45"][seats.indexOf(seat) % 3],
        0.78,
        0.015,
      );
    });
  }

  raise(box);
  crowns(top, high);
  return { top: top.canvas, high: high.canvas, cast: paintCast() };
}

type Box = (
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  z?: number,
  r?: number,
) => void;

function grain(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  c.save();
  c.globalAlpha = 0.35;
  c.strokeStyle = color;
  c.lineWidth = 0.012;
  for (let i = 1; i < 6; i++) {
    c.beginPath();
    c.moveTo(x + 0.05, y + (h * i) / 6);
    c.bezierCurveTo(
      x + w * 0.3,
      y + (h * (i + 0.4)) / 6,
      x + w * 0.6,
      y + (h * (i - 0.4)) / 6,
      x + w - 0.05,
      y + (h * i) / 6,
    );
    c.stroke();
  }
  c.restore();
}

function shelf(c: CanvasRenderingContext2D, box: Box, x: number, y: number, w: number, h: number) {
  box(x, y, w, h, "#6f5139", 1.9);
  const roll = dice(41);
  const tones = ["#d9694f", "#e8dfca", "#6d9b98", "#dcae45", "#3d6f77", "#b78fa0", "#e8dfca"];
  for (let at = y + 0.06; at < y + h - 0.12; ) {
    const t = 0.05 + roll() * 0.07;
    c.fillStyle = tones[Math.floor(roll() * tones.length)];
    c.fillRect(x + 0.05 + roll() * 0.06, at, w - 0.14, t - 0.012);
    at += roll() > 0.9 ? 0.2 : t;
  }
}

function armchair(
  box: Box,
  turned: (x: number, y: number, face: number, d: () => void) => void,
  x: number,
  y: number,
  face: number,
) {
  turned(x, y, face, () => {
    box(-0.45, -0.42, 0.9, 0.86, "#c99a3e", 0.65, 0.16);
    box(-0.29, -0.4, 0.58, 0.6, "#e0b558", 0.42, 0.1);
  });
}

function sofa(box: Box, x: number, y: number, w: number, r: number) {
  box(x, y, w, 2.1, "#3d6f77", 0.7, r);
  box(x + 0.04, y + 0.16, w - 0.24, 0.86, "#558b90", 0.44, 0.08);
  box(x + 0.04, y + 1.07, w - 0.24, 0.86, "#558b90", 0.44, 0.08);
  box(x + 0.2, y + 0.22, 0.32, 0.42, "#dcae45", 0.6, 0.09);
}

function garden(c: CanvasRenderingContext2D, box: Box) {
  c.fillStyle = "#26463c";
  c.fillRect(GROUND.x, GROUND.y, GROUND.w, GROUND.h);
  const roll = dice(7);
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = roll() > 0.5 ? "rgba(58,98,78,.16)" : "rgba(18,42,40,.16)";
    c.beginPath();
    c.ellipse(
      GROUND.x + roll() * GROUND.w,
      GROUND.y + roll() * GROUND.h,
      0.2 + roll() * 0.8,
      0.12 + roll() * 0.4,
      roll() * 3,
      0,
      TAU,
    );
    c.fill();
  }
  // A plinth, the way in from the west and slabs in the yard.
  box(-0.42, -0.42, HOUSE.w + 0.84, HOUSE.h + 0.84, "#4c625c", 0.05, 0.12);
  for (let i = 0; i < 9; i++)
    box(
      -1.62 - i * 1.18,
      5.28 + Math.sin(i * 1.4) * 0.09,
      1.06,
      1.3,
      i % 2 ? "#5d726b" : "#566b65",
      0.04,
      0.05,
    );
  c.save();
  c.beginPath();
  c.rect(7.4, 6.6, 5.2, 6.42);
  c.clip();
  for (let row = 0; row < 11; row++)
    for (let col = -1; col < 6; col++) {
      c.fillStyle = ["#7d8f88", "#74867f", "#859790"][(row * 5 + col * 3 + 9) % 3];
      c.fillRect(7.4 + col + (row % 2) * 0.5 + 0.015, 6.6 + row * 0.6 + 0.015, 0.97, 0.57);
    }
  c.restore();
}

function floors(c: CanvasRenderingContext2D) {
  const roll = dice(19);
  const boards = (x: number, y: number, w: number, h: number, tones: string[], wide: number) => {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    c.fillStyle = "#5d5244";
    c.fillRect(x, y, w, h);
    for (let row = 0; row * wide < h; row++)
      for (let at = x - roll() * 1.6; at < x + w; ) {
        const len = 1.2 + roll() * 1.2;
        c.fillStyle = tones[Math.floor(roll() * tones.length)];
        c.fillRect(at, y + row * wide, len - 0.012, wide - 0.012);
        at += len;
      }
    c.restore();
  };
  boards(0, 0, 11, 5.2, ["#b8a182", "#af9778", "#c0aa8b", "#b49c7c"], 0.17);
  boards(11, 0, 9, 5.2, ["#8b6a50", "#83634a", "#947258", "#7c5d46"], 0.17);
  boards(12.6, 9.8, 7.4, 2.8, ["#b8a182", "#af9778", "#c0aa8b"], 0.17);
  // Hall in pale stone, kitchen in two-tone tiles.
  c.fillStyle = "#a9b3aa";
  c.fillRect(0, 5.2, 20, 1.4);
  for (let i = 0; i < 1500; i++) {
    c.fillStyle = ["#d8d6c8", "#7f9790", "#c79a82"][i % 3];
    c.fillRect(roll() * 20, 5.2 + roll() * 1.4, 0.03 + roll() * 0.04, 0.03 + roll() * 0.03);
  }
  for (let y = 0; y < 12; y++)
    for (let x = 0; x < 15; x++) {
      c.fillStyle = (x + y) % 2 ? "#cfcbb9" : "#7fa09a";
      c.fillRect(x * 0.5, 6.6 + y * 0.5, 0.488, 0.488);
    }
  c.fillStyle = "#b9604a";
  c.fillRect(12.6, 6.6, 3.7, 3.2);
  c.fillStyle = "#3f7f80";
  c.fillRect(16.3, 6.6, 3.7, 3.2);
  // A woven shimmer for the two carpets.
  c.fillStyle = "rgba(255,255,255,.05)";
  for (let i = 0; i < 64; i += 2) c.fillRect(12.6, 6.6 + i * 0.05, 7.4, 0.05);
}

function raise(box: Box) {
  const FULL = 2.4;
  for (const w of walls) {
    const t = w.thick;
    const part = (from: number, to: number, color: string, z: number, thin = 1) => {
      const wide = t * thin;
      if (w.down) box(w.x - wide / 2, w.y + from, wide, to - from, color, z);
      else box(w.x + from, w.y - wide / 2, to - from, wide, color, z);
    };
    let from = -t / 2;
    for (const g of w.gaps) {
      part(from, g.at, "#efe9da", FULL);
      from = g.at + g.len;
      if (g.kind === "window") {
        part(g.at, from, "#c3cec6", 0.8);
        part(g.at, from, "#6fa3a6", 0.9, 0.34);
      }
    }
    part(from, w.len + t / 2, "#efe9da", FULL);
  }
}

function crowns(top: CanvasRenderingContext2D, high: CanvasRenderingContext2D) {
  const tones = [
    ["#1f4a3d", "#2a5d4a", "#387259"],
    ["#33563a", "#446c45", "#5b8551"],
    ["#1c4a4a", "#285d5b", "#39736d"],
  ];
  trees.forEach(([x, y, r, tone], n) => {
    const roll = dice(n * 77 + 5);
    for (let layer = 0; layer < 3; layer++) {
      const reach = r * (1 - layer * 0.27);
      const count = Math.round((60 - layer * 14) * Math.min(1.5, r));
      top.fillStyle = tones[tone][layer];
      high.fillStyle = grey(2.6 + layer * 0.75 + r * 0.3);
      for (let i = 0; i < count; i++) {
        const a = roll() * TAU;
        const d = Math.sqrt(roll()) * reach;
        const size = r * (0.13 + roll() * 0.1);
        for (const c of [top, high]) {
          c.beginPath();
          c.ellipse(
            x + Math.cos(a) * d - layer * 0.05,
            y + Math.sin(a) * d - layer * 0.07,
            size,
            size * 0.62,
            a,
            0,
            TAU,
          );
          c.fill();
        }
      }
    }
  });
}

/* ---------- things that move: people, chairs, lamps and laptops, one per cell ---------- */

export const CELL = 128;
/** How many metres one cell shows. */
export const SPAN = 1.5;
export const COLS = 6;
export const extras = ["chair", "lamp", "laptop", "shade", "pendant"] as const;
export const cellOf = (name: string) => {
  const i = (everyone as string[]).indexOf(name);
  return i >= 0 ? i : everyone.length + (extras as readonly string[]).indexOf(name);
};

function paintCast() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = CELL * COLS;
  const c = canvas.getContext("2d") as CanvasRenderingContext2D;
  const cell = (name: string, draw: () => void) => {
    const i = cellOf(name);
    c.save();
    c.translate(((i % COLS) + 0.5) * CELL, (Math.floor(i / COLS) + 0.5) * CELL);
    c.scale(CELL / SPAN, CELL / SPAN);
    draw();
    c.restore();
  };
  const blob = (x: number, y: number, a: number, b: number, color: string, turn = 0) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, a, b, turn, 0, TAU);
    c.fill();
  };
  for (const id of everyone) {
    const p = people[id];
    cell(id, () => {
      c.lineCap = "round";
      // Forearms on the table, then shoulders, then the head from above.
      for (const side of [-1, 1]) {
        c.strokeStyle = p.shirt;
        c.lineWidth = 0.12;
        c.beginPath();
        c.moveTo(side * 0.23, 0.02);
        c.quadraticCurveTo(side * 0.33, -0.16, side * 0.17, -0.3);
        c.stroke();
        blob(side * 0.14, -0.335, 0.055, 0.06, "#d9a583");
      }
      blob(0, 0.05, 0.31, 0.17, p.shirt);
      c.globalAlpha = 0.18;
      blob(0, 0.12, 0.27, 0.09, "#000");
      c.globalAlpha = 1;
      if (p.cut === "long") blob(0, 0.09, 0.155, 0.19, p.hair);
      blob(0, -0.06, 0.12, 0.12, "#d9a583");
      blob(0, -0.005, 0.145, 0.145, p.hair);
      if (p.cut === "bun") blob(0, 0.13, 0.08, 0.075, p.hair);
      if (p.cut === "cap") blob(0, -0.13, 0.11, 0.075, p.hair);
      c.globalAlpha = 0.22;
      blob(-0.045, -0.045, 0.06, 0.045, "#fff", -0.6);
      c.globalAlpha = 1;
    });
  }
  cell("chair", () => {
    c.fillStyle = "#35595c";
    c.beginPath();
    c.roundRect(-0.23, -0.22, 0.46, 0.44, 0.12);
    c.fill();
    c.strokeStyle = "#e2d3b4";
    c.lineWidth = 0.075;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-0.23, 0.13);
    c.quadraticCurveTo(0, 0.37, 0.23, 0.13);
    c.stroke();
  });
  cell("lamp", () => {
    c.strokeStyle = "#1c3438";
    c.lineWidth = 0.035;
    c.beginPath();
    c.moveTo(-0.16, -0.12);
    c.lineTo(0, 0);
    c.stroke();
    blob(-0.16, -0.12, 0.075, 0.075, "#1c3438");
    blob(0, 0, 0.125, 0.125, "#efe6d2");
    blob(0, 0, 0.05, 0.05, "#cdbf9f");
  });
  cell("pendant", () => {
    blob(0, 0, 0.21, 0.21, "#efe6d2");
    blob(0, 0, 0.15, 0.15, "#e2d5b8");
    blob(0, 0, 0.03, 0.03, "#1c3438");
  });
  cell("laptop", () => {
    c.fillStyle = "#c8d0ce";
    c.beginPath();
    c.roundRect(-0.2, -0.13, 0.4, 0.27, 0.02);
    c.fill();
    c.fillStyle = "#46585a";
    c.fillRect(-0.17, -0.1, 0.34, 0.12);
    c.fillStyle = "#e4f3f2";
    c.fillRect(-0.2, -0.17, 0.4, 0.035);
  });
  cell("shade", () => {
    const g = c.createRadialGradient(0, 0, 0.1, 0, 0, 0.42);
    g.addColorStop(0, "rgba(0,0,0,.6)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(-0.5, -0.5, 1, 1);
  });
  return canvas;
}

export const lampOf = (seat: (typeof seats)[number]) =>
  seat.round ? { x: seat.x, y: seat.y, z: 1.9 } : { ...place(seat, -0.55, -0.16), z: 1.2 };
