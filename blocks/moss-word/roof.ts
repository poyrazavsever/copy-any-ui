import { seeded } from "./bed";

/** The roof the word grows on, drawn in the frame of the word: the ridge is a level line at `ridge`. */
export function drawRoof(
  c: CanvasRenderingContext2D,
  { ridge, letter, from, to, down }: Record<"ridge" | "letter" | "from" | "to" | "down", number>,
  tile: string,
  dark: string,
) {
  const rand = seeded(41);
  const w = letter * 0.205;
  const h = letter * 0.215;
  const mix = (a: string, share: number) => `color-mix(in srgb, ${tile} ${share}%, ${a})`;
  c.save();
  c.fillStyle = mix(dark, 35);
  c.fillRect(from, ridge, to - from, down);

  const first = Math.floor(from / w);
  const last = Math.ceil(to / w);
  // From the eaves up, so that every course lies over the one below it.
  for (let row = Math.ceil(down / h); row >= 0; row--) {
    const y = ridge + row * h;
    for (let i = first; i <= last; i++) {
      const x = i * w;
      const tone = rand();
      c.beginPath();
      c.moveTo(x, y - h * 0.2);
      c.lineTo(x + w, y - h * 0.2);
      c.lineTo(x + w * 0.985, y + h);
      c.ellipse(x + w / 2, y + h, w * 0.485, h * 0.17, 0, 0, Math.PI);
      c.closePath();
      c.save();
      c.shadowColor = mix(dark, 12);
      c.shadowBlur = letter * 0.03;
      c.shadowOffsetY = letter * 0.022;
      c.fillStyle = tone < 0.5 ? mix(dark, 86 + tone * 28) : mix("#ffd9a8", 120 - tone * 40);
      c.fill();
      c.restore();
      // A barrel tile: light from the upper left rolls off to the right.
      const g = c.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, "rgba(58, 20, 10, 0.5)");
      g.addColorStop(0.16, "rgba(255, 214, 170, 0.1)");
      g.addColorStop(0.36, "rgba(255, 224, 186, 0.42)");
      g.addColorStop(0.62, "rgba(140, 50, 24, 0.06)");
      g.addColorStop(1, "rgba(58, 20, 10, 0.66)");
      c.fillStyle = g;
      c.fill();
      const v = c.createLinearGradient(0, y, 0, y + h * 1.17);
      v.addColorStop(0, "rgba(58, 20, 10, 0.34)");
      v.addColorStop(0.35, "rgba(58, 20, 10, 0)");
      v.addColorStop(1, "rgba(255, 214, 170, 0.14)");
      c.fillStyle = v;
      c.fill();
    }
  }
  // Ridge caps close the top, each one lying over the next.
  const long = letter * 0.42;
  const high = letter * 0.105;
  for (let x = Math.ceil(to / long) * long; x > from - long; x -= long) {
    c.beginPath();
    c.roundRect(x, ridge - high * 0.5, long * 1.07, high, [
      high * 0.5,
      high * 0.3,
      high * 0.3,
      high * 0.5,
    ]);
    c.save();
    c.shadowColor = mix(dark, 20);
    c.shadowBlur = letter * 0.03;
    c.shadowOffsetY = letter * 0.02;
    c.fillStyle = mix(dark, 88 + rand() * 12);
    c.fill();
    c.restore();
    const g = c.createLinearGradient(0, ridge - high * 0.5, 0, ridge + high * 0.5);
    g.addColorStop(0, "rgba(255, 224, 186, 0.2)");
    g.addColorStop(0.25, "rgba(255, 224, 186, 0.5)");
    g.addColorStop(0.55, "rgba(140, 50, 24, 0.05)");
    g.addColorStop(1, "rgba(58, 20, 10, 0.6)");
    c.fillStyle = g;
    c.fill();
  }
  c.restore();
}

/** Moss that creeps along the ridge from the first letter to the last, and thins out past them. */
export function ridgeMoss(
  c: CanvasRenderingContext2D,
  { ridge, letter, start, end }: Record<"ridge" | "letter" | "start" | "end", number>,
) {
  const step = letter * 0.02;
  const low = letter * 0.02; // the moss hangs from just below the feet of the letters
  const from = start - letter * 0.5;
  const to = end + letter * 0.28;
  const thick = (x: number) => {
    const u = x / letter;
    const fade = Math.min(1, (x - from) / (letter * 0.45), (to - x) / (letter * 0.3));
    const wave = Math.sin(u * 5.3 + 0.6) * 0.5 + Math.sin(u * 11.7 + 2) * 0.32;
    return letter * (0.1 + 0.045 * wave) * Math.sqrt(Math.max(0, fade));
  };
  c.beginPath();
  c.moveTo(from, ridge);
  for (let x = from; x <= to; x += step) c.lineTo(x, ridge + low - thick(x) * 0.35);
  for (let x = to; x >= from; x -= step) c.lineTo(x, ridge + low + thick(x));
  c.closePath();
  c.fill();
  // Two cushions that found a seam between the tiles.
  for (const [col, row, rx, ry] of [
    [2.5, 2.1, 0.12, 0.055],
    [11.5, 2.1, 0.15, 0.065],
  ]) {
    c.beginPath();
    c.ellipse(
      col * letter * 0.205,
      ridge + row * letter * 0.215,
      rx * letter,
      ry * letter,
      0,
      0,
      7,
    );
    c.fill();
  }
}
