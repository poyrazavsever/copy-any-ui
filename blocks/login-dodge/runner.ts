/*
 * The button as a small animal. It knows a handful of places (the slot, the top of the card, behind
 * it, the ground on both sides) and how to get from one to the next by running and hopping.
 * Positions are offsets from its home in the slot, so home is always 0, 0.
 */

export type Spot = "home" | "slot" | "top" | "behind" | "corner" | "right" | "left";

type Step = {
  kind: "run" | "hop";
  x: number;
  y: number;
  ms: number;
  /** Height of the hop above a straight line. */
  high?: number;
  /** Legs at the end of the step: 0 folded, 1 standing. */
  legs?: number;
  /** In front of the card or behind it; hops switch at the top of the arc. */
  back?: boolean;
};

export type Parts = {
  scene: HTMLElement;
  card: HTMLElement;
  slot: HTMLElement;
  field: HTMLElement;
  button: HTMLElement;
  body: HTMLElement;
  legs: [SVGElement, SVGElement];
  eyes: HTMLElement;
};

const LEG = 15;

export function startRunner(p: Parts, onSpot: (spot: Spot, side: number) => void) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let spot: Spot = "home";
  let side = 1;
  let x = 0;
  let y = 0;
  let legs = 0;
  let stride = 0;
  let lean = 0;
  let squash = 0;
  let squashSpeed = 0;
  let scare = 0;
  let look = { x: 0, y: 0 };
  let gaze = { x: 0, y: 0 };
  let steps: Step[] = [];
  let from = { x: 0, y: 0, legs: 0, at: 0 };
  let then: (() => void) | null = null;
  let frame = 0;
  let last = 0;

  /** Where everything is, measured from the home of the button. */
  const map = () => {
    const slot = p.slot.getBoundingClientRect();
    const card = p.card.getBoundingClientRect();
    const field = p.field.getBoundingClientRect();
    const scene = p.scene.getBoundingClientRect();
    const w = p.button.offsetWidth;
    const h = p.button.offsetHeight;
    const homeX = slot.left + (slot.width - w) / 2;
    const homeY = slot.top + (slot.height - h) / 2;
    const reach = (slot.width - w) / 2 - (homeY - slot.top);
    const stand = (edge: number) => edge - homeY - h - LEG;
    const roomy = scene.right - card.right > w + 56;
    return {
      roomy,
      field: { x: 0, y: stand(field.top) },
      spots: {
        home: { x: 0, y: 0 },
        slot: { x: reach * side, y: -LEG + 1 },
        top: { x: card.left + card.width * 0.62 - homeX - w / 2, y: stand(card.top) },
        behind: { x: card.left + card.width * 0.74 - homeX - w / 2, y: card.top - homeY - 39 },
        corner: { x: card.left + card.width * 0.26 - homeX - w / 2, y: card.top - homeY - 39 },
        right: { x: card.right + 40 - homeX, y: stand(card.bottom) + 10 },
        left: { x: card.left - 40 - w - homeX, y: stand(card.bottom) + 10 },
      } satisfies Record<Spot, { x: number; y: number }>,
      ground: stand(card.bottom) + 4,
    };
  };

  const paint = () => {
    p.button.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
    p.body.style.transform = `rotate(${lean.toFixed(2)}deg) scale(${(1 + squash * 0.45).toFixed(4)}, ${(1 - squash).toFixed(4)})`;
    p.legs.forEach((leg, i) => {
      const swing = Math.sin(stride + i * Math.PI) * 38 * Math.min(1, Math.abs(lean) / 3);
      leg.style.transform = `rotate(${swing.toFixed(1)}deg) scaleY(${legs.toFixed(3)})`;
    });
    p.eyes.style.transform = `translate(${gaze.x.toFixed(2)}px, ${gaze.y.toFixed(2)}px) scale(${(1 + scare * 0.35).toFixed(3)})`;
  };

  const tick = (now: number) => {
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    let busy = false;

    const step = steps[0];
    let tilt = 0;
    if (step) {
      busy = true;
      from.at += dt * 1000;
      const t = Math.min(1, from.at / step.ms);
      const px = x;
      if (step.kind === "run") {
        const e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
        x = from.x + (step.x - from.x) * e;
        y = from.y + (step.y - from.y) * e;
        tilt = Math.max(-7, Math.min(7, (x - px) * 0.9));
        stride += Math.abs(x - px) * 0.075;
      } else {
        const e = t;
        x = from.x + (step.x - from.x) * e;
        y = from.y + (step.y - from.y) * t - 4 * (step.high ?? 60) * t * (1 - t);
        tilt = Math.max(-9, Math.min(9, (x - px) * 0.7)) * (1 - t);
      }
      legs = from.legs + ((step.legs ?? 1) - from.legs) * Math.min(1, t * 2.4);
      if (step.back !== undefined && (step.kind === "run" || t > 0.5))
        p.button.toggleAttribute("data-back", step.back);
      if (t >= 1) {
        x = step.x;
        y = step.y;
        if (step.kind === "hop") squashSpeed += 4.6;
        steps.shift();
        from = { x, y, legs, at: 0 };
        if (steps[0]?.kind === "hop") squashSpeed -= 2.4;
        if (!steps.length) {
          const done = then;
          then = null;
          done?.();
        }
      }
    }
    lean += (tilt - lean) * Math.min(1, dt * 18);
    if (Math.abs(lean) < 0.05 && !step) lean = 0;

    squashSpeed += (-squash * 520 - squashSpeed * 21) * dt;
    squash = Math.max(-0.22, Math.min(0.26, squash + squashSpeed * dt));
    if (Math.abs(squash) + Math.abs(squashSpeed) * 0.02 < 0.002) {
      squash = 0;
      squashSpeed = 0;
    } else busy = true;

    scare += ((step ? 1 : 0) - scare) * Math.min(1, dt * 12);
    if (scare < 0.01 && !step) scare = 0;
    else busy = true;

    gaze = {
      x: gaze.x + (look.x - gaze.x) * Math.min(1, dt * 14),
      y: gaze.y + (look.y - gaze.y) * Math.min(1, dt * 14),
    };
    if (Math.abs(look.x - gaze.x) + Math.abs(look.y - gaze.y) > 0.05 || lean !== 0) busy = true;

    paint();
    frame = busy ? requestAnimationFrame(tick) : 0;
  };
  const run = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const go = (to: Spot, plan: Step[], done: (() => void) | null = null) => {
    spot = to;
    steps = plan;
    from = { x, y, legs, at: 0 };
    then = done;
    if (plan[0]?.kind === "hop") squashSpeed -= 3;
    onSpot(to, side);
    run();
  };
  const pace = (distance: number, speed = 1.25) => Math.max(190, Math.abs(distance) / speed);

  /** The next hiding place, and the way there. */
  const flee = (fromX: number | null) => {
    if (calm.matches || steps.length) return;
    const box = p.button.getBoundingClientRect();
    const away = fromX === null ? 1 : fromX > box.left + box.width / 2 ? -1 : 1;
    if (spot === "home" || spot === "corner" || (spot === "left" && side < 0)) {
      side = spot === "home" ? away : 1;
    }
    const m = map();
    const s = m.spots;
    switch (spot) {
      case "home":
        go("slot", [{ kind: "run", ...s.slot, ms: 300 }]);
        break;
      case "slot":
      case "left":
        go("top", [
          { kind: "hop", ...m.field, ms: 380, high: 54, back: false },
          { kind: "hop", ...s.top, ms: 460, high: 92 },
        ]);
        break;
      case "top":
        go("behind", [{ kind: "hop", ...s.behind, ms: 520, high: 96, legs: 0, back: true }]);
        break;
      case "behind":
        if (m.roomy)
          go("right", [
            { kind: "run", x: s.behind.x, y: m.ground, ms: 260, back: true },
            { kind: "run", ...s.right, ms: pace(s.right.x - s.behind.x, 0.95) },
          ]);
        else
          go("corner", [
            { kind: "run", x: s.behind.x, y: s.behind.y + 70, ms: 190, legs: 0, back: true },
            { kind: "run", x: s.corner.x, y: s.behind.y + 70, ms: 260, legs: 0 },
            { kind: "run", ...s.corner, ms: 260, legs: 0 },
          ]);
        break;
      case "right":
        go("left", [{ kind: "run", ...s.left, ms: pace(s.left.x - s.right.x, 1.1), back: true }]);
        break;
      case "corner":
        go("slot", [
          { kind: "hop", ...m.field, ms: 520, high: 130, back: false },
          { kind: "hop", ...s.slot, ms: 340, high: 50 },
        ]);
        break;
    }
  };

  /** Back to the slot, where it folds its legs and presses itself in. */
  const home = (done?: () => void) => {
    if (spot === "home" && !steps.length) return done?.();
    const press = () => {
      squashSpeed += 5;
      done?.();
    };
    const m = map();
    const end = { x: 0, y: 0 };
    if (calm.matches) {
      steps = [];
      x = 0;
      y = 0;
      legs = 0;
      spot = "home";
      p.button.removeAttribute("data-back");
      onSpot("home", side);
      paint();
      done?.();
      return;
    }
    const low = y > m.field.y;
    const near = spot === "slot" && !steps.length;
    const plan: Step[] = near
      ? [
          { kind: "run", x: 0, y: -LEG + 1, ms: 420, back: false },
          { kind: "run", ...end, ms: 170, legs: 0 },
        ]
      : low
        ? [
            { kind: "hop", x: 0, y: -LEG + 1, ms: 620, high: 120, back: false },
            { kind: "run", ...end, ms: 170, legs: 0 },
          ]
        : [
            { kind: "hop", ...m.field, ms: 500, high: 110, back: false },
            { kind: "hop", x: 0, y: -LEG + 1, ms: 360, high: 46 },
            { kind: "run", ...end, ms: 170, legs: 0 },
          ];
    go("home", plan, press);
  };

  const blink = () => {
    if (document.hidden || calm.matches) return;
    for (const eye of p.eyes.children)
      eye.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(0.1)" }, {}], {
        duration: 170,
      });
  };
  const blinks = setInterval(blink, 4300);

  const ro = new ResizeObserver(() => {
    if (spot === "home") return;
    steps = [];
    then = null;
    const to = map().spots[spot];
    x = to.x;
    y = to.y;
    paint();
  });
  ro.observe(p.scene);

  return {
    flee,
    home,
    at: () => spot,
    moving: () => steps.length > 0,
    /** Turns the eyes to a point on the screen. */
    watch(px: number, py: number) {
      const box = p.eyes.getBoundingClientRect();
      const dx = px - box.left - box.width / 2;
      const dy = py - box.top - box.height / 2;
      const d = Math.hypot(dx, dy) || 1;
      const far = Math.min(1, d / 90);
      look = { x: (dx / d) * 5 * far, y: (dy / d) * 4.5 * far };
      run();
    },
    /** A shake of the head, for tries from the keyboard. */
    refuse() {
      if (calm.matches) return;
      p.body.animate(
        [0, -7, 6, -4, 2, 0].map((d) => ({ translate: `${d}px 0` })),
        { duration: 380, easing: "ease-out" },
      );
    },
    cheer() {
      if (calm.matches || steps.length) return;
      go("home", [
        { kind: "hop", x: 0, y: 0, ms: 380, high: 46, legs: 1 },
        { kind: "hop", x: 0, y: 0, ms: 300, high: 20, legs: 0 },
      ]);
    },
    stop() {
      cancelAnimationFrame(frame);
      clearInterval(blinks);
      ro.disconnect();
    },
  };
}
