/*
 * One minute, one rod. Every catch counts its own points; the same colour again counts double, then
 * three times, then four times. Another colour starts the count over. All of the game that is not
 * drawing or physics lives here.
 */

export const SECONDS = 60;
export const MOST = 4;

export const kinds = ["buoy", "boat", "fish"] as const;
export type Kind = (typeof kinds)[number];
export const hues = ["lemon", "cobalt", "raspberry"] as const;
export type Hue = (typeof hues)[number];

/** Points, and how far from the middle of the hoop the hook may be. One is half the pond. */
export const worth: Record<Kind, { points: number; reach: number }> = {
  buoy: { points: 1, reach: 0.105 },
  boat: { points: 2, reach: 0.088 },
  fish: { points: 3, reach: 0.07 },
};

export type Phase = "ready" | "play" | "pause" | "over";
export type Catch = { kind: Kind; hue: Hue; points: number; times: number };
export type Round = {
  phase: Phase;
  left: number;
  score: number;
  /** How many of one colour in a row, never above MOST. */
  run: number;
  hue: Hue | null;
  caught: Catch[];
  dips: number;
};

export const newRound = (): Round => ({
  phase: "ready",
  left: SECONDS,
  score: 0,
  run: 0,
  hue: null,
  caught: [],
  dips: 0,
});

/** The next catch written down. */
export function land(r: Round, kind: Kind, hue: Hue): Round {
  const times = r.hue === hue ? Math.min(MOST, r.run + 1) : 1;
  const points = worth[kind].points * times;
  return {
    ...r,
    score: r.score + points,
    run: times,
    hue,
    caught: [...r.caught, { kind, hue, points, times }],
  };
}
