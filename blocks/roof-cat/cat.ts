/* Soot. Drawn from a few round shapes that move between sitting and flying. */

export type Pose = {
  /** 0 sits, 1 flies. */
  air: number;
  /** Squash and stretch: the height of the cat, 1 at rest. The width follows. */
  tall: number;
  tilt: number;
  tail: number;
  blink: number;
  /** Where it looks: -1 up to the stars, 1 down. */
  look: number;
};

type Ink = { ink: string; paper: string; star: string };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function drawCat(c: CanvasRenderingContext2D, x: number, y: number, p: Pose, col: Ink) {
  const a = p.air;
  c.save();
  c.translate(x, y);
  c.translate(0, -24 * a);
  c.rotate(p.tilt);
  c.translate(0, 24 * a);
  c.scale(1 / p.tall ** 0.85, p.tall);
  c.lineCap = "round";
  c.lineJoin = "round";

  const hx = mix(14, 31, a);
  const hy = mix(-50, -36, a);
  const nod = p.look * 1.6;

  const tail = () => {
    c.beginPath();
    c.moveTo(mix(-24, -28, a), mix(-9, -24, a));
    c.bezierCurveTo(
      mix(-50, -48, a),
      mix(-4, -26, a),
      mix(-56, -58, a) + p.tail * 4,
      mix(-26, -46, a) + p.tail * 6,
      mix(-45, -74, a) + p.tail * 9,
      mix(-42, -40, a) - p.tail * 9,
    );
  };
  const leg = (x1: number, y1: number, x2: number, y2: number) => {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
  };
  const legs: [number, number, number, number][] = [
    [mix(-15, -22, a), mix(-9, -20, a), mix(-9, -46, a), mix(-5, -8, a)],
    [mix(-14, -18, a), mix(-9, -16, a), mix(-3, -36, a), mix(-5, -1, a)],
    [mix(12, 20, a), mix(-20, -20, a), mix(12, 40, a), mix(-5, -5, a)],
    [mix(19, 24, a), mix(-20, -24, a), mix(20, 51, a), mix(-5, -15, a)],
  ];
  const body = () => {
    c.beginPath();
    // Pear when it sits, bean when it flies.
    c.ellipse(
      mix(-3, 0, a),
      mix(-23, -24, a),
      mix(31, 38, a),
      mix(24, 22, a),
      mix(-0.12, -0.06, a),
      0,
      7,
    );
    c.moveTo(mix(24, 34, a), mix(-34, -27, a));
    c.ellipse(mix(8, 18, a), mix(-34, -27, a), mix(16, 17, a), mix(19, 16, a), 0, 0, 7);
  };
  const head = () => {
    c.beginPath();
    c.ellipse(hx, hy + nod, 21, 16.5, 0, 0, 7);
    c.moveTo(hx - 19.5, hy - 4 + nod);
    c.quadraticCurveTo(hx - 20, hy - 20 + nod, hx - 15, hy - 25 + nod);
    c.quadraticCurveTo(hx - 6, hy - 20 + nod, hx - 2, hy - 13 + nod);
    c.lineTo(hx + 4, hy - 13 + nod);
    c.quadraticCurveTo(hx + 9, hy - 20 + nod, hx + 15, hy - 24 + nod);
    c.quadraticCurveTo(hx + 21, hy - 17 + nod, hx + 20, hy - 3 + nod);
    c.closePath();
  };

  // First everything in paper, a little larger: the cut-out edge that keeps black off black.
  c.strokeStyle = col.paper;
  c.lineWidth = 15;
  tail();
  c.stroke();
  for (const l of legs) {
    leg(...l);
    c.stroke();
  }
  c.lineWidth = 5;
  body();
  c.stroke();
  head();
  c.stroke();

  c.strokeStyle = col.ink;
  c.fillStyle = col.ink;
  c.lineWidth = 9.5;
  tail();
  c.stroke();
  for (const l of legs) {
    leg(...l);
    c.stroke();
  }
  body();
  c.fill();
  head();
  c.fill();

  // Four white socks and a bib.
  c.strokeStyle = col.paper;
  c.lineWidth = 6;
  for (const [x1, y1, x2, y2] of legs) {
    const d = Math.hypot(x2 - x1, y2 - y1);
    leg(x2 - ((x2 - x1) / d) * mix(0.5, 4, a), y2 - ((y2 - y1) / d) * mix(0.5, 4, a), x2, y2);
    c.stroke();
  }
  c.fillStyle = col.paper;
  c.beginPath();
  c.ellipse(
    mix(17, 33, a),
    mix(-29, -21, a),
    mix(6, 7, a),
    mix(9, 4.5, a),
    mix(-0.25, -0.5, a),
    0,
    7,
  );
  c.fill();

  // Face.
  const ex = hx + 5;
  const ey = hy - 1 + nod * 1.7;
  const open = Math.max(0.08, 1 - p.blink);
  // Paper eyes with wide night pupils and a glint of the star it is after.
  c.fillStyle = col.paper;
  c.beginPath();
  c.ellipse(ex - 9, ey, 5.2, 5.6 * open, 0, 0, 7);
  c.moveTo(ex + 13, ey);
  c.ellipse(ex + 8, ey, 5, 5.6 * open, 0, 0, 7);
  c.fill();
  if (open > 0.4) {
    c.fillStyle = col.ink;
    c.beginPath();
    c.ellipse(ex - 7.8, ey + p.look * 1.4, 3.1, 4.1 * open, 0, 0, 7);
    c.ellipse(ex + 9, ey + p.look * 1.4, 3.1, 4.1 * open, 0, 0, 7);
    c.fill();
    c.fillStyle = col.star;
    c.beginPath();
    c.arc(ex - 6.7, ey - 1.6 + p.look * 1.4, 1.3, 0, 7);
    c.arc(ex + 10.1, ey - 1.6 + p.look * 1.4, 1.3, 0, 7);
    c.fill();
  }
  c.fillStyle = col.paper;
  c.beginPath();
  c.moveTo(ex - 2.6, ey + 5.4);
  c.lineTo(ex + 2, ey + 5.4);
  c.lineTo(ex - 0.3, ey + 8);
  c.fill();
  c.restore();
}
