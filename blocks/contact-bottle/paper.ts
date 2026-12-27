/** The written note as a picture, and the mathematics of rolling it up. */

export type Sheet = {
  picture: HTMLCanvasElement;
  width: number;
  height: number;
  scale: number;
  face: number;
};

const num = Number.parseFloat;

/** Copies the paper, its labels, its lines and what was written on it. */
export function copyPaper(paper: HTMLElement, scale: number): Sheet {
  const box = paper.getBoundingClientRect();
  const picture = document.createElement("canvas");
  picture.width = Math.ceil(box.width * scale);
  picture.height = Math.ceil(box.height * scale);
  const sheet = { picture, width: box.width, height: box.height, scale, face: box.height };
  const ctx = picture.getContext("2d");
  if (!ctx) return sheet;
  ctx.scale(scale, scale);
  ctx.fillStyle = getComputedStyle(paper).backgroundColor;
  ctx.fillRect(0, 0, box.width, box.height);
  for (const el of paper.querySelectorAll<HTMLElement>("[data-ink]")) {
    const css = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const left = r.left - box.left + num(css.paddingLeft);
    const top = r.top - box.top + num(css.paddingTop) + num(css.borderTopWidth);
    const line = num(css.lineHeight) || num(css.fontSize) * 1.4;
    const wide = r.width - num(css.paddingLeft) - num(css.paddingRight);
    ctx.fillStyle = css.color;
    ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    ctx.textBaseline = "middle";
    const field = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;
    const text = field ? el.value : (el.textContent ?? "");
    ctx.save();
    ctx.beginPath();
    ctx.rect(left - 2, top - 2, wide + 4, r.height);
    ctx.clip();
    if (el instanceof HTMLTextAreaElement) {
      // The first lines will face us once the note is rolled.
      sheet.face = top + line;
      const ink = ctx.fillStyle;
      ctx.fillStyle = css.borderBottomColor;
      for (let y = line; y < r.height - 2; y += line) ctx.fillRect(left, top + y - 1, wide, 1);
      ctx.fillStyle = ink;
      wrap(ctx, text, wide).forEach((words, i) => {
        ctx.fillText(words, left, top + line * (i + 0.5));
      });
    } else ctx.fillText(text, left, r.top - box.top + r.height / 2);
    ctx.restore();
    if (num(css.borderBottomWidth)) {
      ctx.fillStyle = css.borderBottomColor;
      ctx.fillRect(r.left - box.left, r.bottom - box.top - 1, r.width, 1);
    }
  }
  return sheet;
}

export function wrap(ctx: CanvasRenderingContext2D, text: string, wide: number) {
  const lines: string[] = [];
  for (const part of text.split("\n")) {
    let line = "";
    for (const word of part.split(" ")) {
      const longer = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(longer).width > wide) {
        lines.push(line);
        line = word;
      } else line = longer;
    }
    lines.push(line);
  }
  return lines;
}

/** Radius of the finished roll: a longer letter makes a thicker one. */
export const rollRadius = (letters: number) => 12 + 12 * Math.min(1, letters / 600);

/** Radius after `rolled` pixels of paper, so that the area of the spiral stays right. */
export function radiusAt(rolled: number, all: number, full: number) {
  const core = 7;
  return Math.sqrt(core ** 2 + (full ** 2 - core ** 2) * Math.min(1, rolled / all));
}

const STRIPS = 18;

/**
 * Draws a lying roll around 0 0. `contact` is the line of the sheet that touches the front of the
 * roll; everything above and below it bends away.
 */
export function drawRoll(ctx: CanvasRenderingContext2D, sheet: Sheet, contact: number, r: number) {
  const { picture, width, height, scale } = sheet;
  const round = 2 * Math.PI * r;
  for (let i = 0; i < STRIPS; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / STRIPS;
    const b = a + Math.PI / STRIPS;
    const y = r * Math.sin(a);
    const tall = r * Math.sin(b) - y;
    let from = contact + r * a;
    // Past an edge of the sheet the turn below shows.
    if (from > height - 1) from -= round;
    if (from < 0) from = contact < round ? 1 : from + round;
    const size = Math.min(height - from, r * (b - a));
    ctx.drawImage(
      picture,
      0,
      from * scale,
      picture.width,
      Math.max(1, size * scale),
      -width / 2,
      y,
      width,
      tall + 0.6,
    );
  }
  const shade = ctx.createLinearGradient(0, -r, 0, r);
  shade.addColorStop(0, "rgb(8 60 62 / .34)");
  shade.addColorStop(0.3, "rgb(8 60 62 / 0)");
  shade.addColorStop(0.55, "rgb(8 60 62 / .06)");
  shade.addColorStop(1, "rgb(8 60 62 / .46)");
  ctx.fillStyle = shade;
  ctx.fillRect(-width / 2, -r, width, r * 2 + 0.6);
  // The open end with its spiral.
  ctx.save();
  ctx.translate(-width / 2, 0);
  ctx.scale(0.36, 1);
  ctx.fillStyle = "#b9cdbf";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, 7);
  ctx.fill();
  ctx.strokeStyle = "rgb(8 60 62 / .55)";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let t = 0; t < 17; t += 0.4) {
    const q = (r * (17 - t)) / 17;
    ctx.lineTo(Math.cos(t) * q, Math.sin(t) * q);
  }
  ctx.stroke();
  ctx.restore();
}
