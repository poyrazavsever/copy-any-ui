/** Where the sun stands over Linnet House on a clear day in the middle of May, and what it does there. */

const RAD = Math.PI / 180;
const LATITUDE = 52 * RAD;
const DECLINATION = 18.8 * RAD;
/** The street front looks a little west of south. */
const FRONT = 200;

export const FIRST_HOUR = 6;
export const LAST_HOUR = 22;

export type Sun = {
  /** Height above the horizon, in degrees. */
  altitude: number;
  /** Direction to the sun in plan: x to the east end of the house, y to the street. */
  x: number;
  y: number;
  /** tan(altitude), never zero. */
  slope: number;
};

export function sunAt(hour: number): Sun {
  const turn = (hour - 13) * 15 * RAD; // summer time: the sun is highest at one
  const sinAlt =
    Math.sin(LATITUDE) * Math.sin(DECLINATION) +
    Math.cos(LATITUDE) * Math.cos(DECLINATION) * Math.cos(turn);
  const alt = Math.asin(sinAlt);
  const south = Math.atan2(
    Math.sin(turn),
    Math.cos(turn) * Math.sin(LATITUDE) - Math.tan(DECLINATION) * Math.cos(LATITUDE),
  );
  const azimuth = 180 + south / RAD;
  return {
    altitude: alt / RAD,
    x: Math.cos((azimuth - (FRONT - 90)) * RAD),
    y: Math.cos((azimuth - FRONT) * RAD),
    slope: Math.max(0.02, Math.tan(alt)),
  };
}

export const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));

export function smooth(n: number, from: number, to: number) {
  const t = clamp((n - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/** 0 by day, 1 when the street is dark. */
export const nightAt = (sun: Sun) => smooth(sun.altitude, 5, -7);

/** How strongly the sun strikes the street front, 0 to 1. */
export const frontLight = (sun: Sun) => smooth(sun.y, 0.02, 0.3) * smooth(sun.altitude, 0.5, 9);

export function clock(hour: number) {
  const minutes = Math.round(hour * 4) * 15;
  return `${Math.floor(minutes / 60)}.${String(minutes % 60).padStart(2, "0")}`;
}

export function skyWords(hour: number) {
  const sun = sunAt(hour);
  if (sun.altitude < -1) return "The sun is down";
  if (sun.altitude < 5) return "The sun is low";
  return sun.y > 0.1 ? "Sun on the street front" : "Sun on the courtyard side";
}
