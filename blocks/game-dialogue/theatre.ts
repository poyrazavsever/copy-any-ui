/* The people behind the cloth: they hear what is said, move the rods and glide the scenery. */
import { type Gesture, gesture } from "./gestures";
import { flatPainter } from "./painter-flat";
import { glPainter } from "./painter-gl";
import { type Pose, rest, type Who } from "./rig";
import { compose, makePuppets, nightSet, type Scenery, type Shown } from "./set";

export interface Painter {
  resize: () => void;
  draw: (shown: Shown, light: { dawn: number; flicker: number }) => void;
  destroy: () => void;
}

export function createTheatre(svg: SVGSVGElement, canvas: HTMLCanvasElement, calm: boolean) {
  let painter: Painter = flatPainter(svg);
  const puppets = makePuppets();
  const playing: Record<Who, { name: Gesture | null; since: number }> = {
    heron: { name: null, since: 0 },
    fox: { name: null, since: 0 },
  };
  const now: Scenery = { ...nightSet };
  const goal: Scenery = { ...nightSet };
  const pace: Scenery = { ...nightSet };
  let speaker: Who | null = null;
  let time = 0;
  let tempo = calm ? 0 : 1;
  let awake = performance.now();
  let last = 0;
  let frame = 0;
  let shown = true;
  let gone = false;

  function aim(who: Who, dt: number) {
    const p = playing[who];
    const other = speaker && speaker !== who;
    let pose: Partial<Pose> = {};
    let busy = false;
    if (p.name) {
      const { steps, stay } = gesture(p.name);
      p.since += dt;
      const end = steps[steps.length - 1][0] + 0.55;
      if (p.since > end || calm) pose = stay ?? {};
      else {
        busy = true;
        for (const [t, step] of steps) if (p.since >= t) pose = step;
      }
    }
    const breath = Math.sin(time * 1.7 + (who === "fox" ? 1.3 : 0)) * tempo;
    const goal = { ...rest[who], z: other ? 0.06 : 0, ...pose };
    goal.lean += breath * 0.8;
    goal.neck += breath * 1.1;
    if (speaker === who && !calm) {
      const word = Math.max(0, Math.sin(time * 19)) * (0.6 + 0.4 * Math.sin(time * 7.3));
      goal.jaw = Math.max(goal.jaw, 4 + 15 * word);
      goal.head -= word * 3;
      busy = true;
    }
    puppets[who].goal = goal;
    return busy;
  }

  function step(dt: number) {
    let busy = aim("heron", dt);
    busy = aim("fox", dt) || busy;
    busy = puppets.heron.step(dt) || busy;
    busy = puppets.fox.step(dt) || busy;
    for (const k of Object.keys(goal) as (keyof Scenery)[]) {
      const soft = k === "foxY" ? 26 : k === "patch" ? 9 : 2.2;
      const drag = k === "foxY" ? 7 : k === "patch" ? 6 : 2.9;
      pace[k] += ((goal[k] - now[k]) * soft - pace[k] * drag) * dt;
      now[k] += pace[k] * dt;
      if (Math.abs(goal[k] - now[k]) > 0.004 || Math.abs(pace[k]) > 0.01) busy = true;
    }
    return busy;
  }

  const draw = () =>
    painter.draw(compose(puppets, now, time), {
      dawn: now.dawn,
      flicker: 1 + 0.1 * Math.sin(time * 9.1) * Math.sin(time * 5.3),
    });

  function tick(t: number) {
    frame = 0;
    if (gone || !shown || document.hidden) return;
    const dt = Math.min(0.034, last ? (t - last) / 1000 : 0.016);
    last = t;
    let busy = false;
    for (let i = 0; i < 3; i++) busy = step(dt / 3) || busy;
    // The river runs on for a while after the last word, then the hands rest.
    tempo += ((t - awake > 26000 ? 0 : 1) - tempo) * (1 - Math.exp(-dt * 1.2));
    time += dt * tempo;
    draw();
    if (busy || tempo > 0.02) frame = requestAnimationFrame(tick);
    else last = 0;
  }

  /** Reduced motion: no way there, only the place where everything ends up. */
  const jump = () => {
    if (!calm || gone) return;
    for (const who of ["heron", "fox"] as const) {
      aim(who, 1);
      puppets[who].settle();
    }
    Object.assign(now, goal);
    draw();
  };

  const wake = () => {
    if (calm) return jump();
    awake = performance.now();
    if (!frame && shown && !gone) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  };

  const seen = new IntersectionObserver(([e]) => {
    shown = e.isIntersecting;
    if (shown) wake();
  });
  seen.observe(svg);
  const onHidden = () => !document.hidden && wake();
  document.addEventListener("visibilitychange", onHidden);
  const sized = new ResizeObserver(() => {
    painter.resize();
    draw();
  });
  sized.observe(canvas);

  const giveUp = () => {
    if (gone) return;
    painter.destroy();
    canvas.removeAttribute("data-live");
    painter = flatPainter(svg);
    draw();
  };
  glPainter(canvas, giveUp).then((lit) => {
    if (!lit) return;
    if (gone) return lit.destroy();
    painter = lit;
    draw();
    canvas.setAttribute("data-live", "");
    wake();
  });
  wake();

  return {
    play: (who: Who, name: Gesture | null) => {
      playing[who] = { name, since: 0 };
      wake();
    },
    talk: (who: Who | null) => {
      speaker = who;
      wake();
    },
    move: (to: Partial<Scenery>, at_once = false) => {
      Object.assign(goal, to);
      if (at_once) {
        Object.assign(now, goal);
        Object.assign(pace, { ...nightSet });
      }
      wake();
    },
    wake,
    destroy: () => {
      gone = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      document.removeEventListener("visibilitychange", onHidden);
      painter.destroy();
    },
  };
}

export type Theatre = ReturnType<typeof createTheatre>;
