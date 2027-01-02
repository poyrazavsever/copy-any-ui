import type { CardId } from "./cards";

/** Where a card is: x, y, z in card widths, turn in degrees. */
export type Pose = { x: number; y: number; z: number; turn: number };

/** Places in the fan. The picked card always lies in the middle. */
export type Place = "left" | "middle" | "right";

/** `places` says where each card lies, `pile` its order from the top down. */
export type Fan = { places: Record<CardId, Place>; pile: CardId[] };

const spots: Record<Place, Omit<Pose, "z">> = {
  left: { x: -0.58, y: -0.05, turn: -19 },
  middle: { x: 0, y: 0.05, turn: -2 },
  right: { x: 0.6, y: -0.03, turn: 17 },
};

const GAP = 0.13;

export const firstFan: Fan = {
  places: { day: "left", away: "middle", pair: "right" },
  pile: ["away", "pair", "day"],
};

export function poseOf(fan: Fan, id: CardId): Pose {
  return { ...spots[fan.places[id]], z: (1 - fan.pile.indexOf(id)) * GAP };
}

/** The fan turns one place, so the picked card ends up in the middle and on top. */
export function pickFrom(fan: Fan, id: CardId): Fan {
  const from = fan.places[id];
  if (from === "middle") return fan;
  const next: Record<Place, Place> =
    from === "right"
      ? { right: "middle", middle: "left", left: "right" }
      : { left: "middle", middle: "right", right: "left" };
  return {
    places: {
      day: next[fan.places.day],
      away: next[fan.places.away],
      pair: next[fan.places.pair],
    },
    pile: [id, ...fan.pile.filter((other) => other !== id)],
  };
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (from: number, to: number, t: number) => {
  const k = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return k * k * (3 - 2 * k);
};
const ease = (t: number) => (t < 0.4 ? 3.125 * t * t : 1 - 0.5 * ((1 - t) / 0.6) ** 3);

/**
 * One moment on the way from a to b. `side` is -1 or 1 for the picked card: it swings out to that
 * side, rises past the others while it is clear of them, and comes back in on top. 0 goes straight.
 */
export function between(a: Pose, b: Pose, time: number, side: number): Pose {
  const t = ease(time);
  const out = side === 0 ? 0 : 2 * t * (1 - t);
  return {
    x: mix(a.x, b.x, t) + out * side * 1.15,
    y: mix(a.y, b.y, t) - out * 0.18,
    z:
      side === 0
        ? mix(a.z, b.z, t)
        : mix(a.z, b.z, smooth(0.36, 0.6, t)) + out * 0.5 * smooth(0.3, 0.6, t),
    turn: mix(a.turn, b.turn, t) + out * side * 26,
  };
}

export const toTransform = (p: Pose) =>
  `translate3d(calc(${p.x.toFixed(4)} * var(--card)), calc(${p.y.toFixed(4)} * var(--card)), calc(${p.z.toFixed(4)} * var(--card))) rotate(${p.turn.toFixed(3)}deg)`;

/** Undoes a pose in the plane: the closed pile the fan opens from. */
export const toClosed = (p: Pose) =>
  `rotate(${-p.turn}deg) translate(calc(${-p.x} * var(--card)), calc(${-p.y} * var(--card)))`;
