/**
 * Sixteen posters: twelve drawn here on canvas, four photographs. All inks come from the block's
 * custom properties, so a brand file recolours the whole room.
 *
 * Photos via Unsplash: mit kyo (petals), Dima Solomin (ribs), Alexander Startsev (tulips), Bjørn-Magnus Kristiansen (concrete).
 */

export const W = 800;
export const H = 880;

type Ink = Record<"ink" | "blue" | "red" | "bone" | "mint" | "pink", string>;
type Draw = (c: CanvasRenderingContext2D, i: Ink, font: string) => void;
export interface Poster {
  name: string;
  photo?: string;
  draw?: Draw;
}

const fill = (c: CanvasRenderingContext2D, colour: string) => {
  c.fillStyle = colour;
  c.fillRect(0, 0, W, H);
};
const disc = (c: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string) => {
  c.fillStyle = colour;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};
const letter = (
  c: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  colour: string,
  font: string,
  weight = 800,
) => {
  c.fillStyle = colour;
  c.font = `${weight} ${size}px ${font}`;
  c.fillText(text, x, y);
};

const rings: Draw = (c, i) => {
  fill(c, i.blue);
  for (let k = 5; k > 0; k--) disc(c, 560, 380, k * 112, k % 2 ? i.bone : i.blue);
};
const bigA: Draw = (c, i, f) => {
  fill(c, i.red);
  letter(c, "a", 60, 800, 1120, i.ink, f);
};
const halftone: Draw = (c, i) => {
  fill(c, i.mint);
  for (let y = 0; y < 11; y++)
    for (let x = 0; x < 10; x++) {
      const d = Math.hypot(x - 6.4, y - 3.6) / 8;
      disc(c, 40 + x * 80, 40 + y * 80, Math.max(3, 41 * (1 - d)), i.ink);
    }
};
const halves: Draw = (c, i) => {
  fill(c, i.pink);
  c.fillStyle = i.red;
  for (let k = 0; k < 4; k++) {
    c.beginPath();
    c.arc(k % 2 ? 500 : 300, 220 + k * 220, 220, Math.PI, 0);
    c.fill();
  }
};
const seven: Draw = (c, i, f) => {
  fill(c, i.bone);
  letter(c, "07", 34, 640, 640, i.ink, f, 500);
  disc(c, 690, 130, 54, i.blue);
  disc(c, 690, 760, 54, i.red);
};
const sun: Draw = (c, i) => {
  fill(c, i.ink);
  disc(c, 400, 470, 290, i.red);
  c.fillStyle = i.ink;
  for (let k = 0; k < 7; k++) c.fillRect(0, 470 + k * 44, W, 6 + k * 5);
};
const ampersand: Draw = (c, i, f) => {
  fill(c, i.blue);
  letter(c, "&", 40, 790, 980, i.pink, f);
};
const bloom: Draw = (c, i) => {
  fill(c, i.red);
  c.fillStyle = i.pink;
  c.save();
  c.translate(400, 440);
  for (let k = 0; k < 12; k++) {
    c.rotate(Math.PI / 6);
    c.beginPath();
    c.ellipse(0, -215, 48, 145, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
};
const dial: Draw = (c, i) => {
  fill(c, i.mint);
  c.fillStyle = i.ink;
  c.save();
  c.translate(400, 440);
  for (let k = 0; k < 24; k++) {
    c.rotate(Math.PI / 12);
    c.fillRect(-13, -300, 26, 40 + k * 7);
  }
  c.restore();
};
const smear: Draw = (c, i) => {
  fill(c, i.bone);
  for (let row = 0; row < 4; row++) {
    const y = 170 + row * 182;
    const flip = row % 2 ? -1 : 1;
    const from = row % 2 ? 640 : 160;
    c.globalAlpha = 0.17;
    for (let k = 11; k > 0; k--) {
      c.fillStyle = i.ink;
      c.beginPath();
      c.ellipse(from + flip * k * 44, y, 92 + k * 3, 66, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    c.fillStyle = i.ink;
    c.beginPath();
    c.ellipse(from, y, 92, 66, 0, 0, Math.PI * 2);
    c.fill();
  }
};
const steps: Draw = (c, i) => {
  fill(c, i.pink);
  c.fillStyle = i.blue;
  for (let k = 0; k < 6; k++) c.fillRect(k * 134, 740 - k * 132, 134, H);
};
const crescent: Draw = (c, i) => {
  fill(c, i.red);
  disc(c, 380, 440, 300, i.bone);
  disc(c, 500, 380, 262, i.red);
};

/** Hanging order: photographs never sit side by side, and neither do two posters in one ink. */
export const posters: Poster[] = [
  { name: "Night Pool", photo: "ribs" },
  { name: "Alphabet Fair", draw: bigA },
  { name: "Slow Printing", draw: halftone },
  { name: "Seventh Edition", draw: seven },
  { name: "Moving Pictures", draw: smear },
  { name: "Bulb Market", photo: "tulips" },
  { name: "Target Practice", draw: rings },
  { name: "Summer Bandstand", draw: halves },
  { name: "Concrete Weekend", photo: "concrete" },
  { name: "Last Light", draw: sun },
  { name: "You & Company", draw: ampersand },
  { name: "Open Garden", draw: bloom },
  { name: "Blue Hour", photo: "petals" },
  { name: "Half Past", draw: dial },
  { name: "Moonrise Swim", draw: crescent },
  { name: "Up the Stairs", draw: steps },
];

export function paintPoster(p: Poster, root: HTMLElement, img?: HTMLImageElement) {
  const css = getComputedStyle(root);
  const v = (n: string) => css.getPropertyValue(`--poster-${n}`).trim();
  const ink: Ink = {
    ink: v("ink"),
    blue: v("blue"),
    red: v("red"),
    bone: v("bone"),
    mint: v("mint"),
    pink: v("pink"),
  };
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  if (!c) return canvas;
  fill(c, ink.ink);
  if (img) {
    const k = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * k;
    const h = img.naturalHeight * k;
    c.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  } else p.draw?.(c, ink, css.getPropertyValue("--font-display"));
  return canvas;
}
