import { look, type Point, SHEET, SPAN, smear } from "./optics";
import type { Picture } from "./pictures";

export const PAPER = 1536;
const px = PAPER / (2 * SPAN);

/** The sheet as a canvas: table units in, paint out. North on the paper is up on the canvas. */
export class Paper {
  readonly canvas = document.createElement("canvas");
  /** Goes up with every change, so the views know when to look again. */
  version = 0;
  private ctx: CanvasRenderingContext2D;

  constructor() {
    this.canvas.width = PAPER;
    this.canvas.height = PAPER;
    const ctx = this.canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("No canvas");
    this.ctx = ctx;
  }

  private area(pts: Point[], ink: string) {
    const { ctx } = this;
    ctx.fillStyle = ink;
    ctx.beginPath();
    for (const [x, y] of pts) ctx.lineTo((x + SPAN) * px, (SPAN - y) * px);
    ctx.closePath();
    ctx.fill();
  }

  /** Paints a whole picture, every edge of it bent by the mirror. */
  lay(picture: Picture) {
    const { ctx } = this;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, PAPER, PAPER);
    ctx.fillStyle = picture.paper;
    ctx.beginPath();
    ctx.roundRect(
      (SHEET.left + SPAN) * px,
      (SPAN - SHEET.back) * px,
      (SHEET.right - SHEET.left) * px,
      (SHEET.back - SHEET.front) * px,
      0.16 * px,
    );
    ctx.fill();
    ctx.globalCompositeOperation = "source-atop";
    for (const { ink, pts } of picture.shapes) {
      const bent: Point[] = [];
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        const parts = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.025));
        for (let k = 0; k < parts; k++)
          bent.push(smear(p[0] + ((q[0] - p[0]) * k) / parts, p[1] + ((q[1] - p[1]) * k) / parts));
      });
      this.area(bent, ink);
    }
    this.version++;
  }

  /** A bit of brush on the paper itself. */
  line(a: Point, b: Point, wide: number, ink: string) {
    const { ctx } = this;
    ctx.strokeStyle = ink;
    ctx.lineWidth = wide * px;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo((a[0] + SPAN) * px, (SPAN - a[1]) * px);
    ctx.lineTo((b[0] + SPAN) * px, (SPAN - b[1]) * px + 0.01);
    ctx.stroke();
    this.version++;
  }

  /**
   * A bit of brush on the mirror. The round brush is looked at from the eye, sent to the paper
   * and painted there as the long smear it becomes.
   */
  mirrorLine(
    round: number,
    a: Point,
    b: Point,
    wide: number,
    ink: string,
    toPaper: (p: Point) => Point,
  ) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (wide * 0.2)));
    for (let k = 0; k <= steps; k++) {
      const c: Point = [a[0] + ((b[0] - a[0]) * k) / steps, a[1] + ((b[1] - a[1]) * k) / steps];
      const rim: Point[] = [];
      for (let i = 0; i < 20; i++) {
        const w = (i / 20) * Math.PI * 2;
        const hit = look(round, c[0] + (Math.cos(w) * wide) / 2, c[1] + (Math.sin(w) * wide) / 2);
        if (hit.on === "mirror") rim.push(toPaper(hit.at));
      }
      if (rim.length > 12) this.area(rim, ink);
    }
    this.version++;
  }

  pixels() {
    return this.ctx.getImageData(0, 0, PAPER, PAPER).data;
  }
}
