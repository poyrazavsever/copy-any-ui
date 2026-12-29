import { blend, FINGERS, type NailForm, nailForm, nailPath, onHand, strokeEnds } from "./nail";
import type { LengthId, ShapeId } from "./studio";

/** Milliseconds: the brush arrives, each stroke, the start of the next stroke, the next nail. */
const LEAD = 300;
const STROKE = 175;
const STEP = 190;
const NAIL = 640;
const LEAVE = 420;
const WET = 700;
const DRY = 2600;
const MORPH = 340;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const inOut = (v: number) => (v < 0.5 ? 2 * v * v : 1 - (2 - 2 * v) ** 2 / 2);
const out = (v: number) => 1 - (1 - v) ** 3;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

type Spot = { x: number; y: number; turn: number; show: number; lift: number };

/** Runs the brush over the drawn hand. It only asks for frames while something is still wet or moving. */
export function createPainter(
  svg: SVGSVGElement,
  colour: string,
  shape: ShapeId,
  length: LengthId,
) {
  const find = <T extends Element>(root: Element, part: string) => [
    ...root.querySelectorAll<T & SVGElement>(`[data-part="${part}"]`),
  ];
  const brush = find<SVGGElement>(svg, "brush")[0];
  const bristle = find<SVGPathElement>(svg, "bristle")[0];
  const nails = FINGERS.map((finger, i) => {
    const root = svg.querySelectorAll("[data-nail]")[i];
    const form = nailForm(finger.nail, finger.bed, shape, length);
    return {
      finger,
      outline: find(root, "outline"),
      base: find(root, "base")[0],
      under: find(root, "under"),
      over: find(root, "over"),
      wet: find(root, "wet")[0],
      from: form,
      to: form,
      form,
      done: true,
      wetAt: Number.NEGATIVE_INFINITY,
      progress: [0, 0, 0],
    };
  });
  type Nail = (typeof nails)[number];

  let job = { colour, at: Number.NEGATIVE_INFINITY, from: null as Spot | null };
  let spot: Spot = { x: 0, y: 0, turn: 0, show: 0, lift: 0 };
  let morphAt = Number.NEGATIVE_INFINITY;
  let raf = 0;

  const line = (el: SVGElement, p: number) => {
    el.setAttribute("stroke-dashoffset", String(1 - p));
    el.setAttribute("visibility", p > 0 ? "visible" : "hidden");
  };

  const shapeNail = (nail: Nail) => {
    const { nail: w, bed } = nail.finger;
    const d = nailPath(w, bed, nail.form);
    for (const el of nail.outline) el.setAttribute("d", d);
    for (const set of [nail.under, nail.over])
      set.forEach((el, s) => {
        const { x, from, to } = strokeEnds(w, bed, nail.form[0], s);
        el.setAttribute("d", `M${x} ${from}L${x} ${to}`);
      });
    nail.wet.setAttribute("d", glossPath(w, bed, nail.form));
  };

  const finish = (nail: Nail, now: number) => {
    nail.base.setAttribute("fill", job.colour);
    nail.progress = [0, 0, 0];
    for (const el of [...nail.under, ...nail.over]) line(el, 0);
    nail.done = true;
    nail.wetAt = now;
  };

  const strokeSpot = (i: number, s: number, p: number): Spot => {
    const { finger, form } = nails[i];
    const { x, from, to } = strokeEnds(finger.nail, finger.bed, form[0], s);
    const at = onHand(finger, x * 0.7, mix(from - finger.nail * 0.6, to + finger.nail * 0.4, p));
    return { ...at, turn: finger.turn * 0.6 + 20 + s * 3, show: 1, lift: 0 };
  };

  const between = (a: Spot, b: Spot, k: number): Spot => ({
    x: mix(a.x, b.x, k),
    y: mix(a.y, b.y, k),
    turn: mix(a.turn, b.turn, k),
    show: mix(a.show, b.show, k),
    lift: Math.sin(Math.PI * k),
  });

  const away = (s: Spot): Spot => ({ ...s, x: s.x + 90, y: s.y - 110, turn: s.turn + 14, show: 0 });

  const brushAt = (t: number): Spot => {
    const first = strokeSpot(0, 0, 0);
    if (t < LEAD) return between(job.from ?? away(first), first, out(clamp(t / LEAD)));
    const work = t - LEAD;
    const i = Math.floor(work / NAIL);
    if (i >= nails.length) {
      const last = strokeSpot(nails.length - 1, 2, 1);
      return between(last, away(last), clamp((work - nails.length * NAIL) / LEAVE));
    }
    const inside = work - i * NAIL;
    const s = Math.min(2, Math.floor(inside / STEP));
    const rest = inside - s * STEP;
    if (rest <= STROKE) return strokeSpot(i, s, inOut(rest / STROKE));
    const end = strokeSpot(i, s, 1);
    if (s < 2)
      return between(end, strokeSpot(i, s + 1, 0), clamp((rest - STROKE) / (STEP - STROKE)));
    if (i === nails.length - 1) return end;
    return between(
      end,
      strokeSpot(i + 1, 0, 0),
      inOut(clamp((rest - STROKE) / (NAIL - 2 * STEP - STROKE))),
    );
  };

  const frame = (now: number) => {
    const k = out(clamp((now - morphAt) / MORPH));
    let busy = k < 1;
    const t = now - job.at;

    nails.forEach((nail, i) => {
      if (nail.form !== nail.to) {
        nail.form = k < 1 ? blend(nail.from, nail.to, k) : nail.to;
        shapeNail(nail);
      }
      if (!nail.done) {
        busy = true;
        const local = t - LEAD - i * NAIL;
        nail.progress = nail.over.map((el, s) => {
          const p = inOut(clamp((local - s * STEP) / STROKE));
          line(el, p);
          return p;
        });
        if (local > 0) nail.wet.setAttribute("opacity", String(clamp(local / (STEP * 3))));
        if (nail.progress[2] === 1) finish(nail, now);
      } else {
        const dry = clamp((now - nail.wetAt - WET) / DRY);
        nail.wet.setAttribute("opacity", String((1 - dry) ** 2));
        if (dry < 1) busy = true;
      }
    });

    const working = t < LEAD + nails.length * NAIL + LEAVE;
    if (working) {
      busy = true;
      spot = brushAt(t);
      const size = 1 + spot.lift * 0.07;
      brush.setAttribute(
        "transform",
        `translate(${spot.x.toFixed(2)} ${spot.y.toFixed(2)}) rotate(${spot.turn.toFixed(2)}) scale(${size.toFixed(3)})`,
      );
    } else spot = { ...spot, show: 0 };
    brush.setAttribute("opacity", spot.show.toFixed(3));
    raf = busy ? requestAnimationFrame(frame) : 0;
  };

  const run = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  return {
    /** Paint all nails. Called half-way, the brush turns round and what was painted stays. */
    paint(next: string, still: boolean) {
      if (still) {
        job = { colour: next, at: Number.NEGATIVE_INFINITY, from: null };
        for (const nail of nails) finish(nail, Number.NEGATIVE_INFINITY);
        return run();
      }
      for (const nail of nails) {
        if (nail.progress[0] > 0)
          nail.under.forEach((el, s) => {
            el.setAttribute("stroke", job.colour);
            line(el, nail.progress[s]);
          });
        nail.progress = [0, 0, 0];
        for (const el of nail.over) {
          line(el, 0);
          el.setAttribute("stroke", next);
        }
        nail.done = false;
      }
      job = { colour: next, at: performance.now(), from: spot.show > 0.2 ? spot : null };
      bristle.setAttribute("fill", next);
      run();
    },
    reshape(nextShape: ShapeId, nextLength: LengthId, still: boolean) {
      for (const nail of nails) {
        nail.from = nail.form;
        nail.to = nailForm(nail.finger.nail, nail.finger.bed, nextShape, nextLength);
      }
      morphAt = still ? Number.NEGATIVE_INFINITY : performance.now();
      run();
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}

/** The window seen in wet polish: a tall band with a soft end, on the side of the light. */
export function glossPath(w: number, bed: number, form: NailForm) {
  const x = -w * 0.38;
  const top = -form[0] + w * (form[2] > 0 ? 0.55 : 1.05);
  return `M${x} ${(bed - w * 0.75).toFixed(2)}L${x} ${top.toFixed(2)}`;
}
