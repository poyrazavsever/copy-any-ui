/** Where the sun stands over Hare Water. The usual short solar formulas, good to a minute or two. */
const LATITUDE = 54.4;
const LONGITUDE = -3;
/** British Summer Time. */
const ZONE = 1;
const RAD = Math.PI / 180;

export interface Season {
  id: "may" | "june" | "september";
  label: string;
  /** Day of the year. */
  day: number;
}

export const SEASONS: Season[] = [
  { id: "may", label: "1 May", day: 121 },
  { id: "june", label: "21 June", day: 172 },
  { id: "september", label: "10 September", day: 253 },
];

export interface SunPosition {
  /** Degrees above the horizon. */
  altitude: number;
  /** Degrees clockwise from north. */
  azimuth: number;
}

export function sunAt(day: number, hour: number): SunPosition {
  const g = ((2 * Math.PI) / 365) * (day - 1 + (hour - 12) / 24);
  const drift =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g));
  const tilt =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);
  const minutes = hour * 60 + drift + 4 * LONGITUDE - 60 * ZONE;
  const turn = (minutes / 4 - 180) * RAD;
  const lat = LATITUDE * RAD;
  const high = Math.sin(lat) * Math.sin(tilt) + Math.cos(lat) * Math.cos(tilt) * Math.cos(turn);
  const altitude = Math.asin(high);
  const azimuth = Math.atan2(
    -Math.cos(tilt) * Math.sin(turn),
    Math.sin(tilt) * Math.cos(lat) - Math.cos(tilt) * Math.sin(lat) * Math.cos(turn),
  );
  return { altitude: altitude / RAD, azimuth: (azimuth / RAD + 360) % 360 };
}

/** Sunrise and sunset as decimal hours, with the usual allowance for the bending of light. */
export function daylight(day: number): [number, number] {
  const cross = (from: number, to: number) => {
    let [a, b] = [from, to];
    const up = sunAt(day, b).altitude > -0.833;
    for (let i = 0; i < 24; i++) {
      const m = (a + b) / 2;
      if (sunAt(day, m).altitude > -0.833 === up) b = m;
      else a = m;
    }
    return (a + b) / 2;
  };
  return [cross(1, 13), cross(24, 13)];
}

export function clock(hour: number) {
  const minutes = Math.round(hour * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}
