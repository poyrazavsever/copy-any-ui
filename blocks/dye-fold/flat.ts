import { COLS, packets, ROWS, SPIN } from "./dyeing";
import { type Colours, type Painter, pose, smooth } from "./gl";

/** The same scene without WebGL: flat cloth that turns into a flat packet. */
export function flatPainter(canvas: HTMLCanvasElement, colours: Colours): Painter | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const cloths = [0, 1, 2].map(() => {
    const c = document.createElement("canvas");
    c.width = COLS;
    c.height = ROWS;
    return c;
  });
  let ratio = 1;
  return {
    size(width, height, r) {
      ratio = r;
      canvas.width = Math.round(width * r);
      canvas.height = Math.round(height * r);
    },
    dye(which, bytes) {
      const to = cloths[which].getContext("2d");
      if (!to) return;
      const image = to.createImageData(COLS, ROWS);
      const inks = [colours.indigo, colours.madder, colours.weld];
      for (let i = 0; i < COLS * ROWS; i++) {
        for (let k = 0; k < 3; k++) {
          let v = 250;
          for (let d = 0; d < 3; d++) v *= inks[d][k] ** (bytes[i * 4 + d] / 235);
          image.data[i * 4 + k] = v;
        }
        image.data[i * 4 + 3] = 255;
      }
      to.putImageData(image, 0, 0);
    },
    swap(from, to) {
      [cloths[from], cloths[to]] = [cloths[to], cloths[from]];
    },
    draw(pieces) {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p, i) => {
        const o = pose(p);
        const m = smooth(p.folded);
        const s = p.scale;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.shadowColor = "rgb(40 52 90 / 0.28)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 5;
        if (m < 0.5) {
          ctx.scale(1 - m * 1.2, 1 - m * 1.5);
          ctx.drawImage(cloths[i], -s / 2, -s, s, s * 2);
        } else {
          const grow = 0.4 + 1.2 * (m - 0.5);
          ctx.scale(grow, grow);
          ctx.rotate(Math.atan2(o.gx, o.gy));
          const k = packets[p.kind];
          const shape = new Path2D();
          if (p.kind === "spiral") shape.arc(0, 0, SPIN.radius * s, 0, 7);
          else {
            const corners = [
              [0, 0],
              [0.25, 0],
              [0.25, 0.25],
              [0, 0.25],
            ];
            const list = p.kind === "triangle" ? [corners[0], corners[2], corners[3]] : corners;
            for (const [x, y] of list) shape.lineTo((x - k.x) * s, (y - k.y) * s);
          }
          shape.closePath();
          ctx.fillStyle = "white";
          ctx.fill(shape);
          ctx.shadowColor = "transparent";
          ctx.clip(shape);
          ctx.drawImage(cloths[i], -k.x * s, -k.y * s, s, s * 2);
        }
        ctx.restore();
      });
    },
    free() {},
  };
}
