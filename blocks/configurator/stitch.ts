/** Turns a word into satin stitches and sews them on one after the other. */
const W = 860;
const H = 250;

type Stitch = { x0: number; y0: number; x1: number; y1: number; tone: number };

function digitise(text: string, font: string): Stitch[] {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g || !text.trim()) return [];
  let size = 176;
  g.font = `400 ${size}px ${font}`;
  const wide = g.measureText(text).width;
  size *= Math.min(1, (W - 70) / wide);
  g.font = `400 ${size}px ${font}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = 3;
  g.fillText(text, W / 2, H / 2);
  g.strokeText(text, W / 2, H / 2);
  const data = g.getImageData(0, 0, W, H).data;
  const solid = (x: number, y: number) =>
    x >= 0 && x < W && (data[(Math.round(y) * W + Math.round(x)) * 4 + 3] ?? 0) > 120;

  // threads lean against the slant of the script, so each stroke is crossed rather than followed
  const lean = 0.62;
  const out: Stitch[] = [];
  let odd = 0;
  for (let c0 = -H * lean; c0 < W; c0 += 3.1) {
    odd++;
    let from = -1;
    for (let y = 0; y <= H; y++) {
      const on = y < H && solid(c0 + y * lean, y);
      if (on && from < 0) from = y;
      if (!on && from >= 0) {
        const len = y - from;
        if (len > 2) {
          // long runs are split like a fill stitch, staggered row by row
          const parts = Math.max(1, Math.round(len / 34));
          const shift = parts > 1 ? ((odd % 3) - 1) * 6 : 0;
          for (let n = 0; n < parts; n++) {
            const a = from + (len * n) / parts + (n > 0 ? shift : 0);
            const b = from + (len * (n + 1)) / parts + (n < parts - 1 ? shift : 0);
            out.push({
              x0: c0 + a * lean,
              y0: a,
              x1: c0 + b * lean,
              y1: b,
              tone: ((odd * 7 + n * 3) % 5) / 5,
            });
          }
        }
        from = -1;
      }
    }
  }
  // the crown is round: the line of text dips towards its ends
  const dip = (x: number) => ((x - W / 2) / (W / 2)) ** 2 * 13;
  for (const s of out) {
    s.y0 += dip(s.x0);
    s.y1 += dip(s.x1);
  }
  return out.sort((a, b) => a.x0 + a.x1 - b.x0 - b.x1);
}

const mix = (c: number[], to: number, by: number) =>
  `rgb(${c.map((v) => Math.round(v + (to - v) * by)).join(" ")})`;

export function createSewing(canvas: HTMLCanvasElement, thread: SVGPathElement) {
  canvas.width = W;
  canvas.height = H;
  const maybe = canvas.getContext("2d");
  if (!maybe) return null;
  const g: CanvasRenderingContext2D = maybe;
  let raf = 0;

  const sew = (s: Stitch, c: number[]) => {
    g.lineCap = "round";
    g.strokeStyle = mix(c, 0, 0.34);
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(s.x0, s.y0 + 0.7);
    g.lineTo(s.x1, s.y1 + 0.7);
    g.stroke();
    g.strokeStyle = mix(c, 255, 0.04 + s.tone * 0.14);
    g.lineWidth = 2.1;
    g.beginPath();
    g.moveTo(s.x0, s.y0);
    g.lineTo(s.x1, s.y1);
    g.stroke();
    // the middle of a satin stitch catches the light
    g.strokeStyle = mix(c, 255, 0.38);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(s.x0 * 0.65 + s.x1 * 0.35, s.y0 * 0.65 + s.y1 * 0.35);
    g.lineTo(s.x0 * 0.4 + s.x1 * 0.6, s.y0 * 0.4 + s.y1 * 0.6);
    g.stroke();
  };

  return {
    write(text: string, colour: number[], font: string, slow: boolean) {
      cancelAnimationFrame(raf);
      g.clearRect(0, 0, W, H);
      thread.style.opacity = "0";
      const all = digitise(text, font);
      if (!slow) {
        for (const s of all) sew(s, colour);
        return;
      }
      thread.style.stroke = mix(colour, 0, 0.1);
      const time = Math.min(2100, 700 + text.length * 150);
      const start = performance.now();
      let done = 0;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / time);
        const goal = Math.floor(all.length * t);
        for (; done < goal; done++) {
          const s = all[done];
          if (s) sew(s, colour);
        }
        const s = all[Math.min(done, all.length - 1)];
        if (s && t < 1) {
          // loose end between the cloth and the needle, bobbing with each stitch
          const up = Math.abs(Math.sin(now / 38)) * 26;
          const x = ((s.x1 / W) * 100).toFixed(2);
          const y = ((s.y1 / H) * 100).toFixed(2);
          thread.setAttribute(
            "d",
            `M${x} ${y} Q${Number(x) + 9} ${Number(y) - 40} ${Number(x) + 7} ${(-46 - up).toFixed(1)}`,
          );
          thread.style.opacity = "1";
          raf = requestAnimationFrame(step);
        } else thread.style.opacity = "0";
      };
      raf = requestAnimationFrame(step);
    },
    stop() {
      cancelAnimationFrame(raf);
    },
  };
}

export type Sewing = NonNullable<ReturnType<typeof createSewing>>;
