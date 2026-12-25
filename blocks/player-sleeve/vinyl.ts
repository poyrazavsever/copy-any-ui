/** A fixed, scattered number between 0 and 1. */
const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 3.3) * 43758.5453;
  return x - Math.floor(x);
};

/** Shares of the record's radius: where the music starts, where it ends, and the paper label. */
export const GROOVE = [0.955, 0.77];
export const LABEL = 0.24;

/** Grooves and light only, see-through: the colour of the record lies below. */
export function paintVinyl(canvas: HTMLCanvasElement, size: number) {
  const px = Math.round(size * Math.min(2, devicePixelRatio || 1));
  const g = canvas.getContext("2d");
  if (!g || !px || canvas.width === px) return;
  canvas.width = px;
  canvas.height = px;
  const R = px / 2;
  g.translate(R, R);
  g.lineWidth = 1.1;
  for (let r = LABEL * R; r < R * 0.985; r++) {
    const at = r / R;
    const smooth =
      at > GROOVE[0] + 0.004 || Math.abs(at - GROOVE[1] + 0.012) < 0.006 || at < LABEL + 0.05;
    const v = smooth ? -0.1 : noise(Math.round(r)) * 0.15 - 0.07 + Math.sin(at * 150) * 0.02;
    g.strokeStyle = v < 0 ? `rgb(0 0 0 / ${-v * 2.2})` : `rgb(255 255 255 / ${v})`;
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.stroke();
  }
  // Uneven pressing, so the eye can follow the turning.
  const dull = g.createConicGradient(0.3, 0, 0);
  for (const [at, a] of [
    [0, 0],
    [0.08, 0.07],
    [0.15, 0],
    [0.34, 0.035],
    [0.41, 0],
    [0.6, 0.06],
    [0.66, 0],
    [0.86, 0.03],
    [1, 0],
  ])
    dull.addColorStop(at, `rgb(255 255 255 / ${a})`);
  g.fillStyle = dull;
  g.beginPath();
  g.arc(0, 0, R * 0.985, 0, 7);
  g.fill();
}
