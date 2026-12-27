import { type Camera, place } from "./camera";
import type { Look, Painter, Rgb } from "./gl";
import { KERB, type Mesh, type Shapes, STRIDE, type Vec } from "./mesh";

/* The same pond for browsers without WebGL: the same shapes, sorted from far to near and filled one
 * face at a time. The water is flat here and rings are drawn as ellipses. */

const css = (c: Rgb, k = 1) =>
  `rgb(${c.map((v) => Math.round(Math.min(1, Math.max(0, v * k)) * 255)).join(" ")})`;
const LIGHT: Vec = [-0.485, 0.825, 0.291];

export function makeFlat(canvas: HTMLCanvasElement, shapes: Shapes, look: Look): Painter | null {
  const pen = canvas.getContext("2d");
  if (!pen) return null;
  let sheet: HTMLCanvasElement | null = null;

  const ring = (cam: Camera, r: number, y: number, x = 0, z = 0) => {
    pen.beginPath();
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const p = cam.project([x + Math.cos(a) * r, y, z + Math.sin(a) * r]);
      if (i) pen.lineTo(p[0], p[1]);
      else pen.moveTo(p[0], p[1]);
    }
    pen.closePath();
  };

  return {
    size(w, h) {
      canvas.width = w;
      canvas.height = h;
    },
    text(s) {
      sheet = s;
    },
    draw(f) {
      const cam = f.camera;
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, canvas.width, canvas.height);
      const k = canvas.width / cam.width;
      pen.scale(k, k);
      pen.globalAlpha = 0.24;
      pen.fillStyle = css(look.paints[2]);
      ring(cam, KERB.mid + KERB.wide, -0.04, 0.06, 0.07);
      pen.fill();
      pen.globalAlpha = 1;
      pen.fillStyle = css(look.water);
      ring(cam, 1.05, 0);
      pen.fill();
      pen.fillStyle = css(look.deep);
      pen.globalAlpha = 0.5;
      ring(cam, 0.52, 0);
      pen.fill();
      pen.globalAlpha = 1;
      if (sheet) {
        const [a, b, c] = [
          cam.project([-0.58, -0.1, 0]),
          cam.project([0.58, -0.1, 0]),
          cam.project([0, -0.1, -0.58]),
        ];
        const low = cam.project([0, -0.1, 0.58]);
        pen.drawImage(sheet, 0, 0, 512, 512, a[0], c[1], b[0] - a[0], low[1] - c[1]);
      }
      pen.fillStyle = css(look.deep, 0.72);
      for (const p of f.floats) {
        if (!p.r) continue;
        pen.globalAlpha = 0.45;
        ring(cam, 0.15, 0, p.x + 0.03, p.z);
        pen.fill();
      }
      pen.globalAlpha = 0.6;
      ring(cam, 0.03, 0, f.hook.x, f.hook.z);
      pen.fill();
      pen.globalAlpha = 1;

      const faces: { z: number; p: number[]; c: string }[] = [];
      const add = (mesh: Mesh, at: Float32Array, tint: Rgb) => {
        const n = mesh.data.length / STRIDE;
        const seen: Vec[] = [];
        const lit: number[] = [];
        for (let i = 0; i < n; i++) {
          const d = mesh.data.subarray(i * STRIDE, i * STRIDE + STRIDE);
          const row = (r: number, w: number, o: number) =>
            at[r] * d[o] + at[4 + r] * d[o + 1] + at[8 + r] * d[o + 2] + at[12 + r] * w;
          const world: Vec = [row(0, 1, 0), row(1, 1, 0), row(2, 1, 0)];
          const v = cam.project(world);
          /* What is under water is not seen. */
          if (world[1] < -0.004) v[2] = -1;
          seen.push(v);
          const s = Math.hypot(at[0], at[1], at[2]) || 1;
          lit.push(
            Math.abs(row(0, 0, 3) * LIGHT[0] + row(1, 0, 3) * LIGHT[1] + row(2, 0, 3) * LIGHT[2]) /
              s,
          );
        }
        for (let i = 0; i < mesh.index.length; i += 3) {
          const [a, b, c] = [mesh.index[i], mesh.index[i + 1], mesh.index[i + 2]];
          const [p, q, r] = [seen[a], seen[b], seen[c]];
          if (p[2] < 0 && q[2] < 0 && r[2] < 0) continue;
          if (p[2] < 0 || q[2] < 0 || r[2] < 0) continue;
          const paint = mesh.data[a * STRIDE + 6];
          const base = paint < 0.5 ? tint : look.paints[Math.round(paint) - 1];
          /* Both halves of a square get the same light. */
          const two = mesh.index.subarray(i - (i % 6), i - (i % 6) + 6);
          const light = 0.68 + 0.38 * (two.reduce((sum, v) => sum + lit[v], 0) / 6);
          faces.push({
            z: p[2] + q[2] + r[2],
            p: [p[0], p[1], q[0], q[1], r[0], r[1]],
            c: css(base, light),
          });
        }
      };
      const fill = () => {
        faces.sort((a, b) => b.z - a.z);
        pen.lineWidth = 0.7;
        pen.lineJoin = "round";
        for (const { p, c } of faces) {
          pen.fillStyle = c;
          pen.strokeStyle = c;
          pen.beginPath();
          pen.moveTo(p[0], p[1]);
          pen.lineTo(p[2], p[3]);
          pen.lineTo(p[4], p[5]);
          pen.closePath();
          pen.fill();
          pen.stroke();
        }
        faces.length = 0;
      };
      const still = place([0, 0, 0], [0, 0, 0]);
      add(shapes.kerb, still, look.paints[0]);
      fill();
      for (const it of f.items) if (it.mesh !== "kerb") add(shapes[it.mesh], it.at, it.tint);
      fill();
      for (const m of f.free) add(m, still, look.paints[0]);
      fill();
    },
    end() {},
  };
}
