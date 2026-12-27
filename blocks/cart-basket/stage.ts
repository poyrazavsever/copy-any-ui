import { makeFlat } from "./flat";
import { DT, makePile } from "./pile";
import { FREE_FROM, type Good, type Line } from "./shop";
import { makeView, type View } from "./view";
import { makePainter, type Painter } from "./weave";
import { type Rgb, ROWS, TAU } from "./willow";

/* Turns lines in a cart into a basket: how high it is woven, what lies in it, whether it has a rim. */

const FULL = ROWS * TAU;
/** Rounds that are always there, so an empty basket is still a basket. */
const START = 2.4 * TAU;
export const reach = (worth: number) =>
  START + (FULL - START) * Math.min(1, Math.max(0, worth / FREE_FROM));

export type Stage = ReturnType<typeof makeStage>;

export function makeStage(
  root: HTMLElement,
  box: HTMLElement,
  start: { lines: Line[]; worth: number },
  pictures: Record<Good, HTMLImageElement>,
) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let canvas = document.createElement("canvas");
  let painter: Painter | null = null;
  let view: View | null = null;
  let gone = false;
  let near = true;
  let frame = 0;
  let last = 0;
  let rest = 0;
  let scale = Math.min(2, devicePixelRatio || 1);
  let slow = 0;

  const pile = makePile();
  let goal = reach(start.worth);
  let head = goal;
  let fold = start.worth >= FREE_FROM ? 1 : 0;
  let loose = fold ? 0 : 0.35;
  const sway = { x: 0, z: 0, vx: 0, vz: 0 };
  let beat = 0;
  pile.match(start.lines, false);
  pile.settle();

  const draw = () => {
    if (!view || !painter) return;
    painter.draw({ view, pieces: pile.pieces, head, loose, fold, sway: [sway.x, sway.z] });
  };

  const done = () =>
    pile.calm &&
    head === goal &&
    fold === (goal >= FULL ? 1 : 0) &&
    Math.abs(loose - (goal >= FULL ? 0 : 0.35)) < 0.004 &&
    Math.hypot(sway.x, sway.z) + Math.hypot(sway.vx, sway.vz) < 0.004;

  const step = () => {
    pile.step((hard) => {
      beat += 1.7;
      sway.vx += Math.sin(beat) * Math.min(0.5, hard * 0.12);
      sway.vz += Math.cos(beat) * Math.min(0.5, hard * 0.12);
    });
    const full = goal >= FULL;
    /* The rim has to be opened before a row can be taken out again. */
    if (!full && fold > 0) fold = Math.max(0, fold - DT / 0.6);
    else if (head !== goal) {
      const way = goal - head;
      const speed = Math.min(26, 3 + Math.abs(way) * 3);
      head = Math.abs(way) < speed * DT ? goal : head + Math.sign(way) * speed * DT;
      const want = way < 0 ? 1 : 0.55;
      loose += (want - loose) * 10 * DT;
      sway.vx += Math.cos(head) * 0.5 * DT;
      sway.vz += Math.sin(head) * 0.5 * DT;
    } else {
      loose += ((full ? 0 : 0.35) - loose) * 7 * DT;
      if (full && fold < 1) fold = Math.min(1, fold + DT / 1.25);
    }
    sway.vx += (-sway.x * 190 - sway.vx * 7) * DT;
    sway.vz += (-sway.z * 190 - sway.vz * 7) * DT;
    sway.x += sway.vx * DT;
    sway.z += sway.vz * DT;
  };

  const loop = (now: number) => {
    frame = 0;
    if (gone || !near || document.hidden) {
      last = 0;
      return;
    }
    slow = last && now - last > 32 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 20 && scale > 0.8) {
      scale = Math.max(0.8, scale * 0.7);
      slow = 0;
      fit();
    }
    rest += last ? Math.min(0.06, (now - last) / 1000) : DT;
    last = now;
    while (rest >= DT) {
      step();
      rest -= DT;
    }
    draw();
    if (done()) last = 0;
    else frame = requestAnimationFrame(loop);
  };
  const wake = () => {
    if (!frame && !gone && painter) frame = requestAnimationFrame(loop);
  };

  const fit = () => {
    const side = box.clientWidth;
    if (!side) return;
    view = makeView(side);
    painter?.size(Math.round(view.w * scale), Math.round(view.h * scale));
    draw();
  };
  const sized = new ResizeObserver(fit);
  sized.observe(box);
  const seen = new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    if (near && !done()) wake();
  });
  seen.observe(box);
  const back = () => {
    if (!done()) wake();
  };
  document.addEventListener("visibilitychange", back);

  void (async () => {
    const style = getComputedStyle(root);
    const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (name: string): Rgb => {
      if (!pen) return [0.5, 0.5, 0.5];
      pen.fillStyle = style.getPropertyValue(name).trim();
      pen.fillRect(0, 0, 1, 1);
      const d = pen.getImageData(0, 0, 1, 1).data;
      return [d[0] / 255, d[1] / 255, d[2] / 255];
    };
    painter = await makePainter(canvas, {
      shade: rgb("--basket-shade"),
      bounce: rgb("--sec-bg"),
      ink: rgb("--sec-fg"),
    }).catch(() => null);
    if (!painter) {
      canvas = document.createElement("canvas");
      painter = makeFlat(canvas, pictures);
      await Promise.all(Object.values(pictures).map((p) => p.decode().catch(() => null)));
    }
    if (gone || !painter) return painter?.end();
    canvas.setAttribute("aria-hidden", "true");
    fit();
    box.append(canvas);
    requestAnimationFrame(() => {
      root.dataset.live = "";
    });
    if (!done()) wake();
  })();

  return {
    set(lines: Line[], worth: number) {
      goal = reach(worth);
      pile.match(lines, calm.matches);
      if (calm.matches) {
        /* No movement: the finished picture at once. */
        for (const b of pile.pieces) if (b.p[1] > 2) b.p[1] = 1.5;
        pile.settle();
        head = goal;
        fold = goal >= FULL ? 1 : 0;
        loose = fold ? 0 : 0.35;
        draw();
      } else wake();
    },
    end() {
      gone = true;
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", back);
      delete root.dataset.live;
      painter?.end();
      canvas.remove();
    },
  };
}
