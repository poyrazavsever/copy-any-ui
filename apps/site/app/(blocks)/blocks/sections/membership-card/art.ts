/** Where the drop hits the water, in card widths and heights. */
export const drop = [0.6, 0.335] as const;

const foil = "#f00";
const etch = "#0f0";

function sheet(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d") as CanvasRenderingContext2D;
  c.fillStyle = "#000";
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "lighter";
  c.scale(w / 100, w / 100);
  c.lineCap = "round";
  c.lineJoin = "round";
  return { canvas, c };
}

/** Both faces are drawn on a sheet 100 units wide. Red becomes foil, green an etched line. */
export function front(w: number, h: number, family: string) {
  const { canvas, c } = sheet(w, h);
  const tall = (100 * h) / w;
  const x = drop[0] * 100;
  const y = drop[1] * tall;

  c.strokeStyle = foil;
  c.fillStyle = foil;
  c.beginPath();
  c.arc(x, y, 2.6, 0, 7);
  c.fill();
  // Ripples: they spread out and thin as they travel.
  let r = 6.4;
  for (let i = 0; i < 12; i++) {
    c.lineWidth = 1.3 - i * 0.07;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.stroke();
    r += 3.3 + i * 0.27;
  }

  // Chip
  c.strokeStyle = etch;
  c.lineWidth = 0.42;
  const cx = 9;
  const cy = tall - 41;
  c.beginPath();
  c.roundRect(cx, cy, 20, 16, 3);
  c.roundRect(cx + 6.5, cy + 4.5, 7, 7, 1.6);
  for (const dy of [4.5, 11.5]) {
    c.moveTo(cx, cy + dy);
    c.lineTo(cx + 7, cy + dy);
    c.moveTo(cx + 13, cy + dy);
    c.lineTo(cx + 20, cy + dy);
  }
  c.moveTo(cx + 10, cy);
  c.lineTo(cx + 10, cy + 4.5);
  c.moveTo(cx + 10, cy + 11.5);
  c.lineTo(cx + 10, cy + 16);
  c.stroke();

  c.font = `600 8.6px ${family}`;
  c.letterSpacing = "-0.3px";
  c.fillText("Tidewell", 8.6, tall - 10);
  c.font = `500 4.4px ${family}`;
  c.letterSpacing = "0.1px";
  c.fillStyle = etch;
  c.textAlign = "right";
  c.fillText("No. 0418", 91, tall - 10.2);
  return canvas;
}

export function back(w: number, h: number, family: string) {
  const { canvas, c } = sheet(w, h);
  const tall = (100 * h) / w;

  c.fillStyle = foil;
  c.font = `600 12px ${family}`;
  c.letterSpacing = "-0.55px";
  ["Show this", "at the gate.", "Swim until", "they close."].forEach((line, i) => {
    c.fillText(line, 8.6, 20 + i * 12.6);
  });

  // Gate code: fixed bar widths, wide enough to read as a barcode at any size.
  let x = 9;
  for (const n of "3121421132142311241321231142132") {
    const wide = Number(n) * 0.62;
    c.fillStyle = etch;
    c.fillRect(x, tall - 46, wide, 20);
    x += wide + 1.32;
    if (x > 89) break;
  }

  c.fillStyle = etch;
  c.font = `500 4.4px ${family}`;
  c.letterSpacing = "0.1px";
  c.fillText("Found it? Hand it to any lifeguard.", 8.8, tall - 10.2);
  return canvas;
}
