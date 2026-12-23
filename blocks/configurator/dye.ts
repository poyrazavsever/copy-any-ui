/** Dye that soaks through the cloth from a point. Works on a small RGB buffer; the photo above adds the folds. */
const W = 472;
const H = 308;
// the seams of the cap, in buffer pixels: dye hesitates before it crosses them
const SEAM_X = 236;
const BRIM_Y = 260;

type Rgb = [number, number, number];

function noise(cell: number, seed: number) {
  const gw = Math.ceil(W / cell) + 2;
  const gh = Math.ceil(H / cell) + 2;
  const g = new Float32Array(gw * gh);
  let n = seed;
  for (let i = 0; i < g.length; i++) {
    n = (n * 16807) % 2147483647;
    g[i] = n / 2147483647;
  }
  const out = new Float32Array(W * H);
  const ease = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const gx = Math.floor(x / cell);
      const gy = Math.floor(y / cell);
      const fx = ease(x / cell - gx);
      const fy = ease(y / cell - gy);
      const at = (i: number, j: number) => g[(gy + j) * gw + gx + i] ?? 0;
      const top = at(0, 0) * (1 - fx) + at(1, 0) * fx;
      const low = at(0, 1) * (1 - fx) + at(1, 1) * fx;
      out[y * W + x] = top * (1 - fy) + low * fy;
    }
  return out;
}

export function createDye(canvas: HTMLCanvasElement, first: Rgb) {
  canvas.width = W;
  canvas.height = H;
  const maybe = canvas.getContext("2d");
  if (!maybe) return null;
  const ctx: CanvasRenderingContext2D = maybe;
  const image = ctx.createImageData(W, H);
  const px = image.data;
  const under = new Uint8ClampedArray(px.length);
  const reach = new Float32Array(W * H);
  const big = noise(46, 7);
  const mid = noise(15, 91);
  const fine = noise(3.2, 311);
  let raf = 0;

  const fill = (c: Rgb) => {
    for (let i = 0; i < px.length; i += 4) {
      px[i] = c[0];
      px[i + 1] = c[1];
      px[i + 2] = c[2];
      px[i + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  };
  fill(first);

  return {
    fill(c: Rgb) {
      cancelAnimationFrame(raf);
      fill(c);
    },
    /** x and y run from 0 to 1 across the cap. */
    pour(x: number, y: number, c: Rgb) {
      cancelAnimationFrame(raf);
      under.set(px);
      const ox = x * W;
      const oy = y * H;
      let far = 0;
      for (let j = 0, i = 0; j < H; j++)
        for (let k = 0; k < W; k++, i++) {
          const dx = k - ox;
          const dy = (j - oy) * 1.12;
          let d = Math.sqrt(dx * dx + dy * dy);
          const rough = Math.min(1, d / 60);
          d +=
            (((big[i] ?? 0) - 0.5) * 120 +
              ((mid[i] ?? 0) - 0.5) * 38 +
              ((fine[i] ?? 0) - 0.5) * 16) *
            rough;
          if (k < SEAM_X !== ox < SEAM_X) d += 26;
          if (j < BRIM_Y !== oy < BRIM_Y) d += 34;
          reach[i] = d;
          if (d > far) far = d;
        }
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 1500);
        const front = (1 - (1 - t) ** 2.3) * (far + 40);
        for (let i = 0, p = 0; p < px.length; i++, p += 4) {
          const q = (front - (reach[i] ?? 0)) / 40;
          if (q <= 0) continue;
          const m = q >= 1 ? 1 : q * q * (3 - 2 * q);
          // a wet rim runs ahead of the settled colour
          const wet = 1 - m * (1 - m) * 0.95;
          px[p] = ((under[p] ?? 0) * (1 - m) + c[0] * m) * wet;
          px[p + 1] = ((under[p + 1] ?? 0) * (1 - m) + c[1] * m) * wet;
          px[p + 2] = ((under[p + 2] ?? 0) * (1 - m) + c[2] * m) * wet;
        }
        ctx.putImageData(image, 0, 0);
        if (t < 1) raf = requestAnimationFrame(step);
        else fill(c);
      };
      raf = requestAnimationFrame(step);
    },
    stop() {
      cancelAnimationFrame(raf);
    },
  };
}

export type Dye = NonNullable<ReturnType<typeof createDye>>;
