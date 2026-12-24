import { art, type ItemId, made } from "./items";

const SIZE = 240;
const TIME = 1900;

const load = (id: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = fail;
    img.src = art(id);
  });

const pixels = (img: HTMLImageElement) => {
  const c = document.createElement("canvas");
  c.width = SIZE;
  c.height = SIZE;
  const g = c.getContext("2d", { willReadFrequently: true });
  g?.drawImage(img, 0, 0, SIZE, SIZE);
  return g?.getImageData(0, 0, SIZE, SIZE).data;
};

const soft = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));

/** When ink would reach each point: distance from the middle, bent by soft noise so it creeps. */
function spread() {
  const field = new Float32Array(SIZE * SIZE);
  const rim = new Float32Array(SIZE * SIZE);
  const hash = (x: number, y: number) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const noise = (x: number, y: number) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const u = (x - i) ** 2 * (3 - 2 * (x - i));
    const v = (y - j) ** 2 * (3 - 2 * (y - j));
    const top = hash(i, j) * (1 - u) + hash(i + 1, j) * u;
    const low = hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u;
    return top * (1 - v) + low * v;
  };
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const far = Math.hypot(x - SIZE / 2, y - SIZE / 2) / (SIZE / 2);
      const slow = noise(x / 34, y / 34);
      const fine = noise(x / 13, y / 13) * 0.2 + noise(x / 5, y / 5) * 0.08;
      const at = y * SIZE + x;
      field[at] = far * 0.78 + slow * 0.42 + fine - 0.2;
      // The drop never reaches the sides of the cell, however the noise falls.
      rim[at] = soft((1.02 - far - slow * 0.24 - fine * 0.6) / 0.05);
    }
  return { field, rim };
}

/**
 * Two drawings drown in a drop of ink. As it dries, the pen lines of the new drawing stay behind and
 * the colour bleeds into them. Returns a function that stops it.
 */
export function inkInto(
  canvas: HTMLCanvasElement,
  from: ItemId[],
  to: ItemId,
  begin: () => void,
  end: () => void,
) {
  let frame = 0;
  let over = false;
  const stop = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(frame);
    end();
  };
  canvas.width = SIZE;
  canvas.height = SIZE;
  const g = canvas.getContext("2d");
  const line = load(made.some((id) => id === to) ? `${to}-line` : to);
  Promise.all([...from.map(load), load(to), line])
    .then((pictures) => {
      if (over || !g) return;
      const drawn = pictures.map(pixels);
      const wash = drawn[from.length];
      const pen = drawn[from.length + 1];
      const before = drawn.slice(0, from.length);
      if (!wash || !pen) return stop();
      const { field, rim } = spread();
      const image = g.createImageData(SIZE, SIZE);
      const out = image.data;
      const began = performance.now();
      begin();
      const run = (now: number) => {
        const t = Math.min(1, (now - began) / TIME);
        const wet = 1.25 * (1 - (1 - Math.min(1, t / 0.34)) ** 2.4);
        const dry = 1.55 * soft((t - 0.26) / 0.5);
        const bleed = 1.7 * soft((t - 0.4) / 0.6);
        for (let i = 0; i < field.length; i++) {
          const v = field[i];
          const p = i * 4;
          const drowned = soft((wet - v) / 0.07);
          const inked = drowned * (1 - soft((dry - v) / 0.22)) * rim[i];
          let r = 0;
          let gr = 0;
          let b = 0;
          let a = 0;
          const lay = (sr: number, sg: number, sb: number, sa: number) => {
            r = sr * sa + r * (1 - sa);
            gr = sg * sa + gr * (1 - sa);
            b = sb * sa + b * (1 - sa);
            a = sa + a * (1 - sa);
          };
          if (drowned < 1)
            for (const old of before)
              if (old)
                lay(
                  old[p],
                  old[p + 1],
                  old[p + 2],
                  (old[p + 3] / 255) * (1 - drowned * (rim[i] || soft((wet - v - 0.2) / 0.2))),
                );
          const colour = soft((bleed - v) / 0.34);
          if (colour) lay(wash[p], wash[p + 1], wash[p + 2], (wash[p + 3] / 255) * colour);
          if (colour < 1 && dry > 0)
            lay(pen[p], pen[p + 1], pen[p + 2], (pen[p + 3] / 255) * soft((dry - v + 0.2) / 0.2));
          if (inked) lay(27, 24, 38, inked * 0.96);
          if (a) {
            out[p] = r / a;
            out[p + 1] = gr / a;
            out[p + 2] = b / a;
          }
          out[p + 3] = a * 255;
        }
        g.putImageData(image, 0, 0);
        if (t < 1) frame = requestAnimationFrame(run);
        else stop();
      };
      frame = requestAnimationFrame(run);
    })
    .catch(stop);
  return stop;
}
