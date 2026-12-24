import type { ColumnId, Order } from "./data";

/** A light spring, for cards that make room. */
const spring =
  "linear(0, 0.13 6%, 0.46 15%, 0.82 25%, 1.01 34%, 1.05 42%, 1.035 52%, 1.006 66%, 0.998 80%, 1)";

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export type Shot = { cards: Map<string, DOMRect>; panes: Map<string, number> };

const cardsIn = (root: HTMLElement) => root.querySelectorAll<HTMLElement>("[data-card]");
const panesIn = (root: HTMLElement) => root.querySelectorAll<HTMLElement>("[data-pane]");

/** Where everything is right now, moves in progress included. */
export function shoot(root: HTMLElement): Shot {
  const shot: Shot = { cards: new Map(), panes: new Map() };
  for (const el of cardsIn(root)) shot.cards.set(el.dataset.card ?? "", el.getBoundingClientRect());
  for (const el of panesIn(root)) shot.panes.set(el.dataset.pane ?? "", el.offsetHeight);
  return shot;
}

/** Plays every card and column from where it was to where it now belongs. */
export function settle(root: HTMLElement, before: Shot, flying?: string) {
  if (calm()) return;
  for (const el of cardsIn(root)) {
    const was = before.cards.get(el.dataset.card ?? "");
    for (const a of el.getAnimations()) if (a.id === "move") a.cancel();
    const now = el.getBoundingClientRect();
    if (!was?.width || !now.width || el.dataset.held === "gap") continue;
    const x = was.left - now.left;
    const y = was.top - now.top;
    if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) continue;
    const far = el.dataset.card === flying;
    const lean = far ? Math.max(-7, Math.min(7, x / -90)) : 0;
    const frames: Keyframe[] = [
      { transform: `translate(${x}px, ${y}px)` },
      ...(lean
        ? [
            {
              transform: `translate(${x * 0.35}px, ${y * 0.35}px) rotate(${lean}deg)`,
              offset: 0.24,
            },
          ]
        : []),
      { transform: "none" },
    ];
    el.animate(frames, {
      id: "move",
      duration: far ? 560 : 520,
      easing: far ? "ease-out" : spring,
    });
  }
  for (const el of panesIn(root)) {
    const was = before.panes.get(el.dataset.pane ?? "");
    for (const a of el.getAnimations()) a.cancel();
    const now = el.offsetHeight;
    if (was && now && was !== now)
      el.animate([{ height: `${was}px` }, { height: `${now}px` }], {
        duration: 420,
        easing: spring,
      });
  }
}

export const find = (order: Order, id: string) => {
  for (const column of Object.keys(order) as ColumnId[]) {
    const index = order[column].indexOf(id);
    if (index >= 0) return { column, index };
  }
  return null;
};

/** The same board with one card somewhere else. */
export function place(order: Order, id: string, column: ColumnId, index: number): Order {
  const next = {} as Order;
  for (const key of Object.keys(order) as ColumnId[])
    next[key] = order[key].filter((x) => x !== id);
  next[column].splice(index, 0, id);
  return next;
}

type Carry = {
  root: HTMLElement;
  card: HTMLElement;
  id: string;
  touch: boolean;
  /** Where the pointer took hold, in viewport pixels. */
  from: { x: number; y: number };
  order: () => Order;
  move: (column: ColumnId, index: number) => void;
  drop: () => void;
};

/**
 * Carries a copy of the card on a spring. It hangs from the point where it was taken, leans with
 * the speed of the hand and swings out when the hand stops. Returns functions to steer it.
 */
export function carry({ root, card, id, touch, from, order, move, drop }: Carry) {
  const still = calm();
  const start = card.getBoundingClientRect();
  const hold = { x: from.x - start.left, y: from.y - start.top };
  const ghost = card.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("data-card");
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  ghost.dataset.ghost = "";
  ghost.style.width = `${start.width}px`;
  ghost.style.height = `${start.height}px`;
  ghost.style.transformOrigin = `${hold.x}px ${hold.y}px`;
  root.append(ghost);

  const hand = { ...from };
  const at = { x: start.left, y: start.top };
  const speed = { x: 0, y: 0 };
  let angle = 0;
  let spin = 0;
  let lift = 0;
  let home = false;
  let frame = 0;
  let last = performance.now();

  /** Where the gap for this card is, without the moves still running. */
  const gap = () => {
    const slot = root.querySelector<HTMLElement>(`[data-card="${id}"]`);
    const list = slot?.offsetParent;
    if (!slot || !list) return null;
    const r = list.getBoundingClientRect();
    return { x: r.left + slot.offsetLeft, y: r.top + slot.offsetTop };
  };

  const look = () => {
    for (const tab of root.querySelectorAll<HTMLElement>("[data-tab]")) {
      const r = tab.getBoundingClientRect();
      if (
        r.width &&
        hand.x > r.left &&
        hand.x < r.right &&
        hand.y > r.top - 12 &&
        hand.y < r.bottom
      ) {
        const column = tab.dataset.tab as ColumnId;
        if (find(order(), id)?.column !== column) move(column, 0);
        return;
      }
    }
    const middle = at.x + start.width / 2;
    let best: HTMLElement | null = null;
    let least = Number.POSITIVE_INFINITY;
    for (const list of root.querySelectorAll<HTMLElement>("[data-list]")) {
      const r = list.getBoundingClientRect();
      if (!r.width) continue;
      const dx = Math.max(r.left - middle, 0, middle - r.right);
      const dy = Math.max(r.top - 60 - hand.y, 0, hand.y - r.bottom - 60);
      if (dx + dy < least) {
        least = dx + dy;
        best = list;
      }
    }
    if (!best) return;
    // Compare with the list as it would be without this card, so the gap never flickers.
    const column = best.dataset.list as ColumnId;
    let top = best.getBoundingClientRect().top;
    let index = 0;
    const room = Number.parseFloat(getComputedStyle(best).rowGap) || 0;
    for (const el of best.querySelectorAll<HTMLElement>("[data-card]")) {
      if (el.dataset.card === id) continue;
      if (at.y > top + el.offsetHeight / 2) index++;
      top += el.offsetHeight + room;
    }
    const now = find(order(), id);
    if (now?.column !== column || now.index !== index) move(column, index);
  };

  const end = () => {
    cancelAnimationFrame(frame);
    ghost.remove();
    drop();
  };

  const tick = (time: number) => {
    let left = Math.min((time - last) / 1000, 0.04);
    last = time;
    const goal = home ? gap() : { x: hand.x - hold.x, y: hand.y - hold.y };
    if (!goal) return end();
    const stiff = home ? 420 : 900;
    const damp = home ? 36 : 52;
    while (left > 0) {
      const dt = Math.min(left, 1 / 240);
      left -= dt;
      for (const a of ["x", "y"] as const) {
        speed[a] += ((goal[a] - at[a]) * stiff - speed[a] * damp) * dt;
        at[a] += speed[a] * dt;
      }
      const lean = home ? 0 : Math.max(-13, Math.min(13, speed.x * 0.012));
      spin += ((lean - angle) * 190 - spin * (home ? 26 : 13)) * dt;
      angle += spin * dt;
      lift += ((home ? 0 : 1) - lift) * (1 - Math.exp(-14 * dt));
    }
    if (still) {
      at.x = goal.x;
      at.y = goal.y;
      angle = 0;
    }
    ghost.style.transform = `translate(${at.x}px, ${at.y}px) rotate(${angle.toFixed(2)}deg) scale(${(1 + lift * 0.035).toFixed(4)})`;
    ghost.style.setProperty("--lift", lift.toFixed(3));
    if (home) {
      const close =
        Math.hypot(goal.x - at.x, goal.y - at.y) < 0.6 && Math.hypot(speed.x, speed.y) < 12;
      if (still || (close && Math.abs(angle) < 0.3)) return end();
    } else {
      const edge = 72;
      const push = hand.y > innerHeight - edge ? hand.y - innerHeight + edge : 0;
      const pull = hand.y < edge ? hand.y - edge : 0;
      if (push || pull) scrollBy(0, (push + pull) * 0.2);
      look();
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  if (touch) navigator.vibrate?.(8);

  return {
    to(x: number, y: number) {
      hand.x = x;
      hand.y = y;
    },
    release() {
      home = true;
    },
    end,
  };
}
