import { linesOf, type Mobile, makeMobile, pieces } from "./mobile";
import { drawn, linked } from "./ready";
import { makeScene, type Scene } from "./scene";
import { draw, see } from "./view";

/* Keeps the mobile alive on the page: pointer, light, pauses. Draws only while something moves. */

export type Room = ReturnType<typeof makeRoom>;

function read(style: CSSStyleDeclaration, name: string, light = true) {
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!c) return [0.5, 0.5, 0.5];
  c.fillStyle = style.getPropertyValue(name).trim();
  c.fillRect(0, 0, 1, 1);
  return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].map(
    (v) => (v / 255) ** (light ? 2.2 : 1),
  );
}

export function makeRoom(
  stage: HTMLElement,
  still: SVGSVGElement,
  first: number,
  pick: (value: number) => void,
) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile: Mobile = makeMobile(first);
  const lit: number[] = [0, 0, 0, 0, 0].map((_, i) => (i === first ? 1 : 0));
  let scene: Scene | null = null;
  let frame = 0;
  let last = 0;
  let clock = 0;
  let ended = false;
  let visible = true;
  let ratio = Math.min(2, devicePixelRatio);
  let slow = 0;
  let size = { u: 1, x: 0, y: 0, w: 1, h: 1 };

  const measure = () => {
    const a = stage.getBoundingClientRect();
    const b = still.getBoundingClientRect();
    /* The view box is 1000 wide with the hanging point in the middle of its top edge. */
    size = {
      u: b.width / 1000,
      x: b.left - a.left + b.width / 2,
      y: b.top - a.top,
      w: a.width,
      h: a.height,
    };
  };

  const paint = () => {
    const lines = linesOf(mobile.states);
    if (scene) {
      scene.draw(lines, lit, clock, size);
      return;
    }
    const d = draw(lines, mobile.value);
    for (const [name, path] of Object.entries(d))
      still.querySelector(`[data-part="${name}"]`)?.setAttribute("d", path);
  };

  const wake = () => {
    if (frame || ended || !visible || document.hidden || calm.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  function tick(time: number) {
    frame = 0;
    const real = (time - last) / 1000;
    const dt = Math.min(0.05, real);
    last = time;
    clock += dt;
    mobile.run(dt);
    let fading = false;
    lit.forEach((v, i) => {
      const goal = i === mobile.value ? 1 : 0;
      lit[i] = Math.abs(goal - v) < 0.004 ? goal : v + (goal - v) * (1 - Math.exp(-dt * 3.2));
      if (lit[i] !== goal) fading = true;
    });
    paint();
    slow = scene && real > 0.034 && real < 0.5 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 8 && ratio > 0.9) {
      slow = 0;
      ratio = Math.max(0.85, ratio * 0.75);
      resize();
    }
    if (fading || mobile.unrest() > 0.008) frame = requestAnimationFrame(tick);
  }

  const resize = () => {
    measure();
    if (scene) {
      const c = scene.gl.canvas as HTMLCanvasElement;
      c.width = Math.round(size.w * ratio);
      c.height = Math.round(size.h * ratio);
    }
    paint();
  };

  /* ---------- the hand ---------- */

  /** The piece under a point of the page, and how far away it is in parts of its size. */
  const under = (x: number, y: number) => {
    let best = { i: -1, far: 9 };
    pieces.forEach((p, i) => {
      if (i > 6 || i === 1) return;
      const m = see(mobile.middle(i));
      const dx = (x - size.x) / size.u - m.x;
      const dy = (y - size.y) / size.u - m.y;
      const far = Math.abs(dx) / (p.wide * m.k) + Math.abs(dy) / (p.tall * m.k);
      /* A small piece in front of the big one wins. */
      const score = i === 0 ? far + 0.9 : far;
      if (far < 1.15 && score < best.far) best = { i, far: score };
    });
    return best.i;
  };
  let hand: { x: number; y: number; t: number; i: number; moved: number } | null = null;
  const at = (e: PointerEvent) => {
    const box = stage.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const down = (e: PointerEvent) => {
    const p = at(e);
    const i = under(p.x, p.y);
    hand = { ...p, t: performance.now(), i, moved: 0 };
    if (i >= 0) wake();
  };
  const move = (e: PointerEvent) => {
    const p = at(e);
    const now = performance.now();
    if (!hand) {
      const i = under(p.x, p.y);
      stage.style.cursor = i > 1 ? "pointer" : i === 0 ? "grab" : "";
      hand = { ...p, t: now, i: -1, moved: 0 };
      return;
    }
    const dt = Math.max(8, now - hand.t);
    const [vx, vy] = [(p.x - hand.x) / dt / size.u, (p.y - hand.y) / dt / size.u];
    const i = under(p.x, p.y);
    const pressed = e.buttons > 0;
    if (!pressed) stage.style.cursor = i > 1 ? "pointer" : i === 0 ? "grab" : "";
    const target = pressed && hand.i >= 0 ? hand.i : i;
    if (target >= 0 && dt < 120) {
      /* The hand stirs what it passes, and drags along what it holds. */
      const k = pressed ? 5.5 : 1.3;
      mobile.push(target, [vx * k, -vy * k * 0.4, -Math.abs(vx) * k * 0.35]);
      wake();
    }
    hand = {
      ...p,
      t: now,
      i: hand.i,
      moved: hand.moved + Math.hypot(p.x - hand.x, p.y - hand.y),
    };
  };
  const up = () => {
    if (hand && hand.i > 1 && hand.moved < 8) {
      mobile.push(hand.i, [6, 2, -9]);
      pick(pieces[hand.i].value);
      wake();
    }
    hand = null;
  };
  const leave = () => {
    hand = null;
  };
  stage.addEventListener("pointerdown", down);
  stage.addEventListener("pointermove", move);
  stage.addEventListener("pointerup", up);
  stage.addEventListener("pointercancel", leave);
  stage.addEventListener("pointerleave", leave);

  /* ---------- start and end ---------- */

  measure();
  paint();
  const watch = new ResizeObserver(resize);
  watch.observe(stage);
  const near = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  near.observe(stage);
  document.addEventListener("visibilitychange", wake);

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  (async () => {
    const style = getComputedStyle(stage);
    const made = makeScene(
      canvas,
      {
        straw: read(style, "--sec-straw"),
        deep: read(style, "--sec-straw-deep"),
        glow: read(style, "--sec-glow"),
        thread: read(style, "--sec-accent"),
        room: read(style, "--sec-bg"),
        shade: read(style, "--sec-shade", false),
        beam: read(style, "--sec-beam", false),
      },
      linesOf(mobile.states).length,
    );
    if (!made || !(await linked(made.gl, made.programs)) || ended) return made?.end();
    made.build();
    scene = made;
    resize();
    if (!(await drawn(made.gl)) || ended) {
      scene = null;
      return;
    }
    still.before(canvas);
    stage.dataset.live = "";
    mobile.breathe(1);
    wake();
    canvas.addEventListener("webglcontextlost", () => {
      scene = null;
      delete stage.dataset.live;
      canvas.remove();
      paint();
    });
  })();

  return {
    choose(value: number) {
      mobile.choose(value);
      if (calm.matches) {
        mobile.calm(12);
        lit.forEach((_, i) => {
          lit[i] = i === value ? 1 : 0;
        });
        paint();
      } else wake();
    },
    end() {
      ended = true;
      cancelAnimationFrame(frame);
      watch.disconnect();
      near.disconnect();
      document.removeEventListener("visibilitychange", wake);
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", up);
      stage.removeEventListener("pointercancel", leave);
      stage.removeEventListener("pointerleave", leave);
      scene?.end();
      scene = null;
      canvas.remove();
      delete stage.dataset.live;
    },
  };
}
