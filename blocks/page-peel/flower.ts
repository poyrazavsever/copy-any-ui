/* The print on the back of the page: a dahlia cut in lino, five inks on dark blue. Drawn once. */

export type Inks = { paper: string; leaf: string; inks: string[] };

/** Small seeded generator, so the print is the same on every visit. */
function dice(seed: number) {
  let n = seed;
  return () => {
    n = (n * 1664525 + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

export function printFlower(size: number, { paper, leaf, inks }: Inks) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext("2d");
  if (!g) return canvas;
  const roll = dice(7);
  const wob = (n: number) => (roll() - 0.5) * 2 * n;

  g.fillStyle = paper;
  g.fillRect(0, 0, size, size);
  g.translate(size / 2, size / 2);
  g.scale(size / 1000, size / 1000);
  g.lineCap = "round";

  // One petal along +y: a knife-cut outline, then gouge marks from the root to the tip.
  const petal = (len: number, wide: number, fill: string, cuts: string[], many: number) => {
    const side = (x: number) => {
      const out: [number, number][] = [];
      for (let i = 0; i <= 13; i++) {
        const t = i / 13;
        const w = Math.sin(Math.PI * t ** 0.8) ** 0.75 * (1 - t * 0.18);
        out.push([x * wide * w + wob(2.6), len * t + wob(2)]);
      }
      return out;
    };
    g.beginPath();
    for (const [x, y] of [...side(1), ...side(-1).reverse()]) g.lineTo(x, y);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < many; i++) {
      const lane = wob(0.86);
      const from = roll() * 0.66;
      const to = Math.min(0.97, from + 0.1 + roll() * 0.34);
      const at = (t: number) => lane * wide * Math.sin(Math.PI * t ** 0.8);
      g.beginPath();
      g.moveTo(at(from), len * from);
      g.quadraticCurveTo(at((from + to) / 2) + wob(3), len * ((from + to) / 2), at(to), len * to);
      g.strokeStyle = cuts[Math.floor(roll() * cuts.length)];
      g.lineWidth = 1.2 + roll() * 3.4;
      g.stroke();
    }
    g.restore();
  };

  const [plum, rose, coral, amber, butter] = inks;

  for (let i = 0; i < 9; i++) {
    g.save();
    g.rotate((i / 9) * Math.PI * 2 + 0.2 + wob(0.12));
    g.translate(0, 190);
    petal(270 + wob(22), 46, leaf, [paper, paper, butter], 34);
    g.restore();
  }

  const rings: [number, number, number, number, string, string[]][] = [
    [22, 128, 282, 40, plum, [paper, rose, rose, butter]],
    [22, 112, 252, 38, rose, [plum, plum, coral, butter]],
    [20, 88, 218, 35, coral, [rose, plum, amber, butter]],
    [18, 62, 178, 31, coral, [amber, amber, rose, plum]],
    [16, 40, 140, 26, amber, [coral, coral, butter, rose]],
    [14, 20, 104, 21, butter, [amber, coral, amber]],
    [10, 4, 62, 14, amber, [coral, butter]],
  ];
  rings.forEach(([count, start, len, wide, fill, cuts], ring) => {
    for (let i = 0; i < count; i++) {
      g.save();
      g.rotate(((i + (ring % 2) / 2) / count) * Math.PI * 2 + wob(0.05));
      g.translate(0, start);
      const long = len + wob(len * 0.07);
      // A dark sliver under each petal keeps the layers apart, as an unprinted gap would.
      g.save();
      g.scale(1.14, 1.025);
      petal(long, wide, paper, [], 0);
      g.restore();
      petal(long, wide, fill, cuts, 15);
      g.restore();
    }
  });
  g.fillStyle = plum;
  for (let i = 0; i < 46; i++) {
    const r = 30 * Math.sqrt(roll());
    const a = roll() * Math.PI * 2;
    g.beginPath();
    g.arc(Math.cos(a) * r, Math.sin(a) * r, 1.6 + roll() * 2.4, 0, Math.PI * 2);
    g.fill();
  }
  return canvas;
}
