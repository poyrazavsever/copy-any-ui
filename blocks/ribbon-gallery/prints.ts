/*
 * Ten pictures, drawn here with a few flat inks. `dark` pictures get light letters where the front
 * words cross them. Replace `draw` with your own drawing, or draw a loaded image into the sheet.
 */

type Pen = CanvasRenderingContext2D;
export const PRINT = { w: 1024, h: 768 };

const ink = {
  navy: "#1d2442",
  tomato: "#d9432b",
  butter: "#f3c653",
  mint: "#9accb4",
  pink: "#efa9b3",
  cobalt: "#2a4dc0",
  cream: "#f3ecdc",
  forest: "#1e5645",
  plum: "#54203d",
  sky: "#a8cde6",
};

const { w: W, h: H } = PRINT;
const fill = (c: Pen, colour: string) => {
  c.fillStyle = colour;
  c.fillRect(0, 0, W, H);
};
const disc = (c: Pen, colour: string, x: number, y: number, r: number) => {
  c.fillStyle = colour;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};
const shape = (c: Pen, colour: string, path: string) => {
  c.fillStyle = colour;
  c.fill(new Path2D(path));
};
const line = (c: Pen, colour: string, width: number, path: string) => {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.stroke(new Path2D(path));
};

function lowSun(c: Pen) {
  fill(c, ink.tomato);
  disc(c, ink.butter, 560, 452, 268);
  c.fillStyle = ink.navy;
  c.fillRect(0, 452, W, H);
  c.fillStyle = ink.butter;
  for (let i = 0; i < 8; i++) {
    const wide = 262 - i * 27 + (i % 2) * 34;
    c.beginPath();
    c.roundRect(560 - wide + (i % 3) * 16, 476 + i * 35, wide * 2, 15 - i * 0.7, 8);
    c.fill();
  }
  shape(
    c,
    ink.cream,
    "M196 520 l96 0 -18 30 -62 0ZM240 508 l0 -118 64 104 0 14ZM232 508 l0 -92 -46 82 0 10Z",
  );
}

function nightStairs(c: Pen) {
  fill(c, ink.navy);
  disc(c, ink.butter, 206, 172, 74);
  for (let i = 0; i < 8; i++) {
    const x = 150 + i * 122;
    const y = 700 - i * 82;
    c.fillStyle = ink.pink;
    c.fillRect(x, y, W, 24);
    c.fillStyle = i % 2 ? ink.plum : ink.tomato;
    c.fillRect(x, y + 24, W, H);
    shape(c, "rgb(29 36 66 / 0.34)", `M${x} ${y + 24} l122 0 0 -82 0 60 -92 ${H} -30 0Z`);
  }
}

function pears(c: Pen) {
  fill(c, ink.mint);
  c.fillStyle = ink.cream;
  c.fillRect(0, 520, W, H);
  const pear =
    "M0 -262 C46 -262 58 -214 66 -160 C78 -96 138 -78 138 18 C138 104 78 146 0 146 C-78 146 -138 104 -138 18 C-138 -78 -78 -96 -66 -160 C-58 -214 -46 -262 0 -262Z";
  const one = (x: number, y: number, k: number, tilt: number, main: string, side: string) => {
    c.save();
    c.translate(x, y);
    shape(
      c,
      "rgb(30 86 69 / 0.28)",
      `M-90 ${132 * k} C40 ${70 * k} 330 ${96 * k} 356 ${132 * k} C330 ${176 * k} 20 ${176 * k} -90 ${132 * k}Z`,
    );
    c.rotate(tilt);
    c.scale(k, k);
    shape(c, main, pear);
    c.clip(new Path2D(pear));
    shape(c, side, "M30 -300 C10 -140 180 -60 60 170 L220 170 220 -300Z");
    c.restore();
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    line(c, ink.plum, 13, `M0 ${-256 * k} q4 ${-46 * k} 34 ${-66 * k}`);
    c.restore();
  };
  one(388, 470, 1.18, -0.1, ink.butter, "#dd9f34");
  one(690, 548, 0.94, 0.16, ink.tomato, "#a92f22");
}

function scallops(c: Pen) {
  fill(c, ink.cobalt);
  const r = 128;
  for (let row = 0; row < 9; row++)
    for (let col = -1; col < 5; col++) {
      const x = col * r * 2 + (row % 2) * r;
      const y = 60 + row * 92;
      disc(c, ink.cobalt, x, y + r, r);
      for (const [size, tone] of [
        [112, ink.cream],
        [88, ink.cobalt],
        [66, (row + col) % 4 === 0 ? ink.tomato : ink.sky],
        [42, ink.cobalt],
      ] as const)
        disc(c, tone, x, y + r, size);
    }
}

function arches(c: Pen) {
  fill(c, ink.pink);
  c.fillStyle = "#e08d97";
  c.fillRect(0, 610, W, H);
  const tones = [ink.tomato, ink.plum, ink.butter, ink.cobalt, ink.sky];
  tones.forEach((tone, i) => {
    const half = 330 - i * 60;
    const top = 210 + i * 62;
    const foot = 700 - i * 22;
    const x = 512 + i * 14;
    shape(
      c,
      tone,
      `M${x - half} ${foot} V${top + half * 0.55} A${half} ${half} 0 0 1 ${x + half} ${top + half * 0.55} V${foot}Z`,
    );
  });
  disc(c, ink.cream, 574, 520, 26);
}

function fish(c: Pen) {
  fill(c, ink.butter);
  const body =
    "M150 392 C250 196 560 150 742 366 C800 330 866 262 930 250 C904 340 900 430 934 540 C868 520 800 466 744 420 C560 628 256 590 150 392Z";
  shape(c, ink.forest, body);
  c.save();
  c.clip(new Path2D(body));
  c.strokeStyle = ink.mint;
  c.lineWidth = 9;
  for (let col = 0; col < 9; col++)
    for (let row = 0; row < 9; row++) {
      c.beginPath();
      c.arc(400 + col * 46, 190 + row * 52 + (col % 2) * 26, 30, -1.2, 1.2);
      c.stroke();
    }
  c.restore();
  line(c, ink.mint, 12, "M352 232 C402 330 402 456 346 548");
  disc(c, ink.cream, 258, 352, 30);
  disc(c, ink.navy, 264, 354, 14);
  line(c, ink.tomato, 14, "M92 690 q46 -34 92 0 t92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0 92 0");
}

function hills(c: Pen) {
  fill(c, ink.sky);
  disc(c, ink.cream, 740, 196, 92);
  shape(c, "#6fa9a4", "M0 430 C160 300 300 300 450 396 S760 330 1024 402 V768 H0Z");
  shape(c, "#3d8272", "M0 520 C220 420 380 470 560 540 S880 560 1024 470 V768 H0Z");
  shape(c, ink.forest, "M0 650 C240 560 420 520 640 610 S920 700 1024 640 V768 H0Z");
  shape(c, ink.cream, "M432 500 h96 v72 h-96Z");
  shape(c, ink.tomato, "M416 504 l64 -56 64 56Z");
  shape(c, ink.navy, "M468 530 h24 v42 h-24Z");
  for (const [x, y, h] of [
    [166, 604, 150],
    [226, 596, 104],
    [782, 650, 168],
    [856, 672, 118],
  ])
    shape(
      c,
      "#143c31",
      `M${x} ${y - h} C${x + h * 0.26} ${y - h * 0.4} ${x + h * 0.22} ${y} ${x} ${y} S${x - h * 0.26} ${y - h * 0.4} ${x} ${y - h}Z`,
    );
}

function chair(c: Pen) {
  fill(c, ink.cream);
  c.fillStyle = ink.tomato;
  c.fillRect(0, 560, W, H);
  shape(c, "rgb(84 32 61 / 0.42)", "M356 690 L640 690 1024 610 1024 560 890 560 600 624 356 660Z");
  line(
    c,
    ink.cobalt,
    26,
    "M392 690 L410 440 M640 690 L616 440 M452 640 L462 440 M584 640 L574 440",
  );
  shape(
    c,
    ink.cobalt,
    "M372 418 h284 q14 0 14 16 v18 q0 14 -14 14 h-284 q-14 0 -14 -14 v-18 q0 -16 14 -16Z",
  );
  line(c, ink.cobalt, 26, "M392 430 L372 132 M636 430 L656 132");
  shape(c, ink.butter, "M352 124 C440 84 588 84 676 124 L668 252 C586 222 442 222 360 252Z");
  disc(c, ink.sky, 866, 184, 76);
}

function branch(c: Pen) {
  fill(c, ink.forest);
  line(c, ink.mint, 10, "M60 716 C300 640 560 500 960 90");
  const at = (t: number) => {
    const u = 1 - t;
    const p = (a: number, b: number, d: number, e: number) =>
      u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * e;
    return [p(60, 300, 560, 960), p(716, 640, 500, 90)];
  };
  for (let i = 0; i < 11; i++) {
    const [x, y] = at(0.1 + i * 0.086);
    c.save();
    c.translate(x, y);
    c.rotate((i % 2 ? 0.62 : -1.72) - i * 0.03);
    const k = 1.12 - Math.abs(i - 5) * 0.06;
    c.scale(k, k);
    shape(
      c,
      i === 6 ? ink.tomato : i % 3 ? ink.mint : ink.butter,
      "M0 0 C50 -78 160 -82 226 0 C160 70 50 64 0 0Z",
    );
    line(c, ink.forest, 6, "M18 0 H176");
    c.restore();
  }
}

function tent(c: Pen) {
  fill(c, ink.plum);
  const dots = [
    [96, 120],
    [214, 60],
    [330, 168],
    [470, 78],
    [650, 132],
    [790, 58],
    [912, 176],
    [140, 268],
    [864, 318],
    [560, 210],
  ];
  dots.forEach(([x, y], i) => {
    disc(c, ink.pink, x, y, i % 3 ? 5 : 9);
  });
  shape(c, "#3a1229", "M0 606 C260 540 760 560 1024 616 V768 H0Z");
  shape(c, "rgb(243 198 83 / 0.22)", "M512 640 m-420 0 a420 96 0 1 0 840 0 a420 96 0 1 0 -840 0Z");
  shape(c, ink.butter, "M512 262 L800 652 H224Z");
  shape(c, ink.tomato, "M512 262 L800 652 H640Z");
  shape(c, ink.navy, "M512 330 L576 652 H448Z");
  line(c, ink.cream, 6, "M512 262 L150 676 M512 262 L880 676");
}

export const prints = [
  { name: "Low sun", year: "2025", tint: ink.tomato, dark: true, draw: lowSun },
  { name: "Two pears", year: "2024", tint: ink.mint, dark: false, draw: pears },
  { name: "Night stairs", year: "2025", tint: ink.navy, dark: true, draw: nightStairs },
  { name: "Open arches", year: "2023", tint: ink.pink, dark: false, draw: arches },
  { name: "Cold hills", year: "2024", tint: ink.sky, dark: true, draw: hills },
  { name: "One fish", year: "2025", tint: ink.butter, dark: false, draw: fish },
  { name: "Harbour waves", year: "2022", tint: ink.cobalt, dark: true, draw: scallops },
  { name: "Empty chair", year: "2024", tint: ink.cream, dark: true, draw: chair },
  { name: "Eleven leaves", year: "2023", tint: ink.forest, dark: true, draw: branch },
  { name: "Tent light", year: "2025", tint: ink.plum, dark: true, draw: tent },
];

export function print(i: number) {
  const sheet = document.createElement("canvas");
  sheet.width = W;
  sheet.height = H;
  const c = sheet.getContext("2d");
  if (c) prints[i].draw(c);
  return sheet;
}
