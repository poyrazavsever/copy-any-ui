import { type Camera, makeCamera, place } from "./camera";
import { makeFlat } from "./flat";
import { type Frame, type Item, type Look, makePainter, type Painter, type Rgb } from "./gl";
import { type Mesh, shapes as makeShapes, paint, tube, type Vec } from "./mesh";
import { makePond, type News, STEP } from "./pond";
import { type Hue, hues, type Kind, type Phase, SECONDS } from "./rules";
import { makeSound } from "./sound";

/* Puts the pond on the page: canvas, clock, pointer, and which of the two painters does the work. */

export type Calls = {
  tick(left: number): void;
  /** Answers with the points for this catch. */
  caught(kind: Kind, hue: Hue): { points: number; times: number };
  dipped(): void;
  /** Somebody clicked on the pond while no round was running. */
  begin(): void;
};
export type Stage = ReturnType<typeof makeStage>;

const REST = 26;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function readLook(root: HTMLElement) {
  const one = document.createElement("canvas");
  one.width = one.height = 1;
  const pen = one.getContext("2d", { willReadFrequently: true });
  const style = getComputedStyle(root);
  const rgb = (name: string): Rgb => {
    if (!pen) return [0.5, 0.5, 0.5];
    pen.fillStyle = style.getPropertyValue(name).trim();
    pen.fillRect(0, 0, 1, 1);
    const d = pen.getImageData(0, 0, 1, 1).data;
    return [d[0] / 255, d[1] / 255, d[2] / 255];
  };
  const look: Look = {
    water: rgb("--pond-water"),
    deep: rgb("--pond-deep"),
    shade: rgb("--pond-shade"),
    paints: ["--pond-white", "--pond-wood", "--sec-fg", "--pond-steel", "--sec-accent"].map(rgb),
  };
  const tints = Object.fromEntries(hues.map((h) => [h, rgb(`--pond-${h}`)])) as Record<Hue, Rgb>;
  return { look, tints, font: style.getPropertyValue("--font-display").trim() };
}

export function makeStage(root: HTMLElement, pad: HTMLElement, pop: HTMLElement, calls: Calls) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const { look, tints, font } = readLook(root);
  const shapes = makeShapes();
  const sound = makeSound();
  const sheet = document.createElement("canvas");
  sheet.width = 768;
  sheet.height = 512;

  let camera: Camera | null = null;
  let painter: Painter | null = null;
  let canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  let phase: Phase = "ready";
  let spent = 0;
  let sum = 0;
  let shown = "";
  let frame = 0;
  let last = 0;
  let rest = 0;
  let idle = 0;
  let near = true;
  let gone = false;
  let waiting = false;
  let scale = Math.min(2, devicePixelRatio || 1);
  let slow = 0;
  const keys = { x: 0, z: 0 };

  const news: News = {
    dip: () => calls.dipped(),
    splash: () => sound.plop(),
    caught(kind, hue, at) {
      if (phase !== "play") return 0;
      const { points, times } = calls.caught(kind, hue);
      sound.hit(times);
      if (camera) {
        const p = camera.project([at[0], at[1] + 0.34, at[2]]);
        pop.textContent = times > 1 ? `+${points}, ${times}×` : `+${points}`;
        pop.style.left = `${p[0]}px`;
        pop.style.top = `${p[1]}px`;
        pop.dataset.hue = hue;
        const up = calm.matches ? 0 : 1;
        pop.animate(
          [
            {
              opacity: 0,
              transform: `translate(-50%, -50%) translateY(${up * 24}px) scale(${1 - up * 0.5})`,
            },
            { opacity: 1, transform: "translate(-50%, -50%) scale(1.08)", offset: 0.16 },
            { opacity: 1, transform: "translate(-50%, -50%)", offset: 0.75 },
            { opacity: 0, transform: `translate(-50%, -50%) translateY(${up * -26}px)` },
          ],
          { duration: 1250, easing: "cubic-bezier(.2,.8,.3,1)" },
        );
      }
      return points;
    },
  };
  const pond = makePond(news);

  const write = (words: string) => {
    if (words === shown) return;
    shown = words;
    const pen = sheet.getContext("2d");
    if (!pen || !painter) return;
    pen.clearRect(0, 0, 768, 512);
    pen.fillStyle = "#fff";
    pen.textAlign = "center";
    const put = (s: string, x: number, y: number, wide: number, high: number) => {
      pen.font = `100px ${font}`;
      const m = pen.measureText(s);
      const w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
      const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      const k = Math.min(wide / w, high / h);
      pen.save();
      pen.translate(x, y);
      pen.scale(k, k);
      pen.fillText(
        s,
        (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2,
        (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
      );
      pen.restore();
    };
    put(words, 256, 256, 430, 250);
    for (const n of [1, 2, 3]) put(`${n}`, 640, (n - 0.5) * (512 / 3), 100, 92);
    painter.text(sheet);
  };

  const draw = () => {
    if (!camera || !painter) return;
    /* The floor counts the seconds, and shows the points once they are gone. */
    write(phase === "over" ? `${sum}` : `${Math.ceil(SECONDS - spent)}`);
    const { hook, tip, high } = pond;
    const items: Item[] = [{ mesh: "kerb", at: place([0, 0, 0], [0, 0, 0]), tint: look.paints[0] }];
    let mark: Frame["mark"] = null;
    for (const f of pond.floats) {
      if (f.state === "away") continue;
      const hung = f.state !== "swim";
      const top: Vec = [0, hung ? { boat: 0.255, fish: 0.2, buoy: 0.25 }[f.kind] : 0, 0];
      const turn: Vec = [f.lean[0], f.turn, f.lean[1]];
      const at = place([f.x, f.y, f.z], turn, f.size, top);
      items.push({ mesh: f.kind, at, tint: tints[f.hue], mirror: true });
      if (hung) {
        const low = { boat: 0.058, fish: 0.036, buoy: 0.055 }[f.kind];
        mark = {
          at: place([f.x, f.y, f.z], turn, f.size, [0, top[1] + low, 0]),
          digit: { buoy: 0, boat: 1, fish: 2 }[f.kind],
        };
      }
    }
    for (const d of pond.drops)
      items.push({ mesh: "drop", at: place(d.p, [0, 0, 0], d.r), tint: look.paints[0] });
    const swing = clamp(hook.v[0] * 0.2, -0.6, 0.6);
    items.push({
      mesh: "hook",
      at: place(hook.p, [clamp(-hook.v[2] * 0.2, -0.6, 0.6), 0, swing]),
      tint: look.paints[4],
      mirror: true,
    });

    /* The rod: stiff in the hand, soft at the tip. */
    const tall = root.clientWidth < root.clientHeight * 1.49 || root.clientWidth < 1180;
    const grip: Vec = tall ? [tip[0] * 0.4 + 0.4, 0.5, 1.2] : [tip[0] * 0.4 + 0.52, 0.5, 1.72];
    const mid: Vec = [0, 1, 2].map(
      (k) => grip[k] + ((k === 1 ? high : tip[k]) - grip[k]) * 0.62 + (k === 1 ? 0.07 : 0),
    ) as Vec;
    const curve = (t: number): Vec =>
      [0, 1, 2].map(
        (k) => (1 - t) ** 2 * grip[k] + 2 * t * (1 - t) * mid[k] + t * t * tip[k],
      ) as Vec;
    const rod = tube(
      Array.from({ length: 28 }, (_, i) => curve(i / 27)),
      (t) => (t ? 0.021 - 0.0155 * t ** 0.7 : 0.002),
      (t) => (t < 0.72 ? paint.dark : Math.floor(t * 27) % 4 < 1 ? paint.white : paint.accent),
    );
    /* The line hangs a little when nothing pulls on it. */
    const line = tube(
      Array.from({ length: 7 }, (_, i) => {
        const t = i / 6;
        return [0, 1, 2].map((k) => tip[k] + (hook.p[k] - tip[k]) * t) as Vec;
      }),
      () => 0.0034,
      () => paint.white,
    );
    const free: Mesh[] = [rod, line];
    painter.draw({
      camera,
      items,
      free,
      mark,
      floats: pond.floats.map((f) => ({
        x: f.x,
        z: f.z,
        r:
          f.state === "swim"
            ? f.t < 0
              ? 1 + f.t
              : 1
            : f.state === "held"
              ? Math.max(0, 0.7 - f.t)
              : 0,
      })),
      hook: { x: hook.p[0], z: hook.p[2], y: Math.max(0, hook.p[1] - 0.06) },
      high: pond.water.high,
      time: calm.matches ? 0 : pond.time,
    });
  };

  const moving = () =>
    near &&
    !document.hidden &&
    !gone &&
    phase !== "pause" &&
    (phase === "play" || (!calm.matches && idle < REST));

  const loop = (now: number) => {
    frame = 0;
    if (!moving()) {
      last = 0;
      draw();
      return;
    }
    const gap = last ? Math.min(0.09, (now - last) / 1000) : STEP;
    if (last && now - last > 30) slow++;
    else slow = Math.max(0, slow - 0.5);
    last = now;
    if (slow > 24 && scale > 0.75) {
      scale = Math.max(0.75, scale * 0.72);
      slow = 0;
      fit();
    }
    idle += phase === "play" ? 0 : gap;
    if (phase === "play") {
      const before = Math.ceil(SECONDS - spent);
      spent = Math.min(SECONDS, spent + gap);
      const left = Math.ceil(SECONDS - spent);
      if (left !== before) {
        calls.tick(left);
        if (!left) sound.bell();
      }
    }
    pond.flow(
      phase === "play"
        ? 1 + 0.6 * (spent / SECONDS)
        : phase === "over"
          ? 0.6
          : clamp((REST - idle) / 4, 0, 1),
    );
    pond.aim.x += keys.x * 1.25 * gap;
    pond.aim.z += keys.z * 1.25 * gap;
    if (keys.x || keys.z) bound();
    if (waiting && Math.hypot(pond.tip[0] - pond.aim.x, pond.tip[2] - pond.aim.z) < 0.035) {
      waiting = false;
      pond.drop();
    }
    rest += gap;
    while (rest >= STEP) {
      pond.step();
      rest -= STEP;
    }
    draw();
    frame = requestAnimationFrame(loop);
  };
  const wake = () => {
    if (!frame && painter && !gone) frame = requestAnimationFrame(loop);
  };

  const bound = () => {
    const far = Math.hypot(pond.aim.x, pond.aim.z);
    if (far > 0.97) {
      pond.aim.x *= 0.97 / far;
      pond.aim.z *= 0.97 / far;
    }
  };
  /** The hook goes to the point under the pointer, at the height of the hoops. */
  const point = (e: PointerEvent) => {
    if (!camera) return;
    const r = root.getBoundingClientRect();
    const lift = e.pointerType === "mouse" ? 0 : 54;
    Object.assign(pond.aim, camera.pick(e.clientX - r.left, e.clientY - r.top - lift, 0.24));
    bound();
  };
  const stir = () => {
    idle = 0;
    wake();
  };

  const fit = () => {
    const r = root.getBoundingClientRect();
    const p = pad.getBoundingClientRect();
    if (!r.width || !p.width) return;
    camera = makeCamera(
      { x: p.left - r.left, y: p.top - r.top, w: p.width, h: p.height },
      r.width,
      r.height,
    );
    painter?.size(Math.round(r.width * scale), Math.round(r.height * scale));
    if (painter && !frame) draw();
  };

  const move = (e: PointerEvent) => {
    if (phase === "pause" || phase === "over") return;
    if (e.pointerType !== "mouse" && !pad.hasPointerCapture(e.pointerId)) return;
    point(e);
    stir();
  };
  const down = (e: PointerEvent) => {
    if (e.button || phase === "pause" || phase === "over") return;
    if (e.pointerType === "mouse") {
      point(e);
      if (phase === "ready") calls.begin();
      waiting = true;
    } else if (phase === "play") {
      pad.setPointerCapture(e.pointerId);
      point(e);
    }
    stir();
  };
  const up = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return;
    if (phase === "ready") {
      point(e);
      calls.begin();
      waiting = true;
    } else if (phase === "play" && pad.hasPointerCapture(e.pointerId)) waiting = true;
    stir();
  };
  pad.addEventListener("pointermove", move);
  pad.addEventListener("pointerdown", down);
  pad.addEventListener("pointerup", up);

  const seen = new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    last = 0;
    wake();
  });
  seen.observe(pad);
  const sized = new ResizeObserver(fit);
  sized.observe(root);
  sized.observe(pad);
  const shownAgain = () => {
    last = 0;
    wake();
  };
  document.addEventListener("visibilitychange", shownAgain);
  calm.addEventListener("change", shownAgain);

  void (async () => {
    await document.fonts.load(`100px ${font}`).catch(() => null);
    painter = await makePainter(canvas, shapes, look).catch(() => null);
    if (!painter) {
      /* A canvas that was asked for WebGL cannot be drawn on in any other way. */
      canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      painter = makeFlat(canvas, shapes, look);
      scale = Math.min(1.5, scale);
    }
    if (gone || !painter) return painter?.end();
    fit();
    draw();
    root.prepend(canvas);
    requestAnimationFrame(() => {
      root.dataset.live = "";
    });
    wake();
  })();

  return {
    sound,
    set(next: Phase, score: number) {
      sum = score;
      const again = next === "play" && phase !== "pause";
      phase = next;
      last = 0;
      idle = 0;
      waiting = false;
      if (again || next === "ready") spent = 0;
      wake();
    },
    refill() {
      pond.again();
      stir();
    },
    drop() {
      waiting = false;
      pond.drop();
      stir();
    },
    steer(x: number, z: number) {
      keys.x = x;
      keys.z = z;
      stir();
    },
    end() {
      gone = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      document.removeEventListener("visibilitychange", shownAgain);
      calm.removeEventListener("change", shownAgain);
      pad.removeEventListener("pointermove", move);
      pad.removeEventListener("pointerdown", down);
      pad.removeEventListener("pointerup", up);
      sound.end();
      painter?.end();
      canvas.remove();
      delete root.dataset.live;
    },
  };
}
