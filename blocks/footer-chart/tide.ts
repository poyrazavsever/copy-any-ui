/* An invented tide for an invented yard: high water at 10:40 and 23:05, 0.7 m at low, 5.3 m at high. */

const PERIOD = 12.42;
const HIGH = 10.67;
/** The slip can be used while there is more than this over chart datum. */
const NEEDS = 3;

export const START = 13;

export const level = (hour: number) => 3 + 2.3 * Math.cos(((hour - HIGH) / PERIOD) * 2 * Math.PI);

export const clock = (hour: number) => {
  const minutes = Math.round((((hour % 24) + 24) % 24) * 60) % 1440;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
};

export const highs = [clock(HIGH), clock(HIGH + PERIOD)];
export const lows = [clock(HIGH - PERIOD / 2), clock(HIGH + PERIOD / 2)];

export function report(hour: number) {
  const phase = (((hour - HIGH) % PERIOD) + PERIOD) % PERIOD;
  const near = Math.min(phase, PERIOD - phase, Math.abs(phase - PERIOD / 2)) < 0.3;
  const top = phase < 0.3 || phase > PERIOD - 0.3;
  const move = near
    ? top
      ? "high water"
      : "low water"
    : phase < PERIOD / 2
      ? "falling"
      : "rising";
  const open = level(hour) >= NEEDS;
  const turn = PERIOD / 4;
  const next = open
    ? hour + (phase < PERIOD / 2 ? turn - phase : PERIOD + turn - phase)
    : hour + (PERIOD - turn - phase);
  return { depth: `${level(hour).toFixed(1)} m`, move, open, until: clock(next) };
}

/** 0 by day, 1 at night, with a slow dusk and dawn in between. */
export function dusk(hour: number) {
  const ease = (t: number) => {
    const k = Math.min(1, Math.max(0, t));
    return k * k * (3 - 2 * k);
  };
  return Math.max(ease((hour - 17.5) / 3), ease((7 - hour) / 2.5));
}
