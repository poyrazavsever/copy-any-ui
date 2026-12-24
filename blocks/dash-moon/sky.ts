/*
 * The sky, worked out rather than drawn: short series for the Sun and Moon (good to about a tenth
 * of a degree) and Kepler orbits for the planets. `day` counts from 1 January 2027 and may be a
 * fraction, so everything can move between two dates. Times are GMT on the zero meridian.
 */

export const DAYS = 365;
export const LATITUDE = 58;

const RAD = Math.PI / 180;
const sin = (deg: number) => Math.sin(deg * RAD);
const cos = (deg: number) => Math.cos(deg * RAD);
const turn = (deg: number) => ((deg % 360) + 360) % 360;

/** Days since noon, 1 January 2000. */
const since = (day: number, hour = 0) => 9861.5 + day + hour / 24;

/** Ecliptic to equatorial, in degrees. */
function equator(lon: number, lat: number) {
  const tilt = 23.436;
  const x = cos(lat) * cos(lon);
  const y = cos(tilt) * cos(lat) * sin(lon) - sin(tilt) * sin(lat);
  const z = sin(tilt) * cos(lat) * sin(lon) + cos(tilt) * sin(lat);
  return { ra: turn(Math.atan2(y, x) / RAD), dec: Math.asin(z) / RAD };
}

function sunLongitude(d: number) {
  const g = 357.529 + 0.98560028 * d;
  return 280.459 + 0.98564736 * d + 1.915 * sin(g) + 0.02 * sin(2 * g);
}

function moonPlace(d: number) {
  const m = 134.963 + 13.064993 * d;
  const f = 93.272 + 13.22935 * d;
  const e = 297.85 + 12.190749 * d;
  const g = 357.529 + 0.98560028 * d;
  const lon =
    218.316 +
    13.176396 * d +
    6.289 * sin(m) +
    1.274 * sin(2 * e - m) +
    0.658 * sin(2 * e) +
    0.214 * sin(2 * m) -
    0.186 * sin(g) -
    0.114 * sin(2 * f) +
    0.059 * sin(2 * e - 2 * m) +
    0.057 * sin(2 * e - g - m) +
    0.053 * sin(2 * e + m) +
    0.046 * sin(2 * e - g) -
    0.041 * sin(g - m);
  const lat = 5.128 * sin(f) + 0.281 * sin(m + f) + 0.278 * sin(m - f) + 0.173 * sin(2 * e - f);
  return { lon, lat };
}

/** How far the Moon has run ahead of the Sun: 0 new, 90 first quarter, 180 full. */
export function moonAge(day: number, hour = 21) {
  const d = since(day, hour);
  return turn(moonPlace(d).lon - sunLongitude(d));
}

export const moonLit = (day: number) => (1 - cos(moonAge(day))) / 2;

/** The next evening on which the Moon is nearest to `age`, or nothing before the year ends. */
export function nextPhase(day: number, age: number) {
  const away = (n: number) => Math.abs(turn(moonAge(n) - age + 180) - 180);
  for (let n = day + 1; n < DAYS; n++)
    if (away(n) < 13 && away(n) <= away(n - 1) && away(n) < away(n + 1)) return n;
  return undefined;
}

export function sun(day: number) {
  const lon = sunLongitude(since(day, 12));
  const { ra, dec } = equator(lon, 0);
  const late = turn(280.459 + 0.98564736 * since(day, 12) - ra + 180) - 180;
  const noon = 12 - late / 15;
  const half =
    Math.acos((sin(-0.833) - sin(LATITUDE) * sin(dec)) / (cos(LATITUDE) * cos(dec))) / RAD / 15;
  return { noon, dec, rise: noon - half, set: noon + half, length: half * 2 };
}

export const sunHeight = (day: number, hour: number) => {
  const { dec, noon } = sun(day);
  const up = sin(LATITUDE) * sin(dec) + cos(LATITUDE) * cos(dec) * cos((hour - noon) * 15);
  return Math.asin(up) / RAD;
};

/** Right ascension that stands due south at ten in the evening. */
export const southAtTen = (day: number) => turn(280.461 + 0.98564737 * since(day, 22) + 150);

export const moonAtTen = (day: number) => {
  const { lon, lat } = moonPlace(since(day, 22));
  return equator(lon, lat);
};

/** A place on a round map of the sky: overhead in the middle, north up, east left. */
export function onMap(ra: number, dec: number, south: number) {
  const h = south - ra;
  const up = sin(LATITUDE) * sin(dec) + cos(LATITUDE) * cos(dec) * cos(h);
  const east = -cos(dec) * sin(h);
  const north = cos(LATITUDE) * sin(dec) - sin(LATITUDE) * cos(dec) * cos(h);
  const flat = Math.hypot(east, north) || 1;
  const r = (90 - Math.asin(up) / RAD) / 90;
  return { x: (-east / flat) * r, y: (-north / flat) * r, up: up > 0 };
}

/** Distance, stretch, longitude in 2000, direction of the near point, degrees a day. */
const ORBITS = [
  [0.387, 0.2056, 252.25, 77.46, 4.092339],
  [0.723, 0.0068, 181.98, 131.6, 1.602131],
  [1, 0.0167, 100.46, 102.94, 0.985609],
  [1.524, 0.0934, -4.55, -23.94, 0.524033],
  [5.203, 0.0484, 34.4, 14.73, 0.083086],
  [9.537, 0.0539, 49.95, 92.6, 0.03347],
  [19.19, 0.0473, 313.24, 170.95, 0.011731],
  [30.07, 0.0086, -55.12, 44.96, 0.005981],
];

/** Direction of each planet from the Sun and its true distance, Mercury first. */
export const planets = (day: number) =>
  ORBITS.map(([a, e, l, near, speed]) => {
    const m = l + speed * since(day, 21) - near;
    let k = m * RAD;
    for (let i = 0; i < 6; i++) k = m * RAD + e * Math.sin(k);
    const x = a * (Math.cos(k) - e);
    const y = a * Math.sqrt(1 - e * e) * Math.sin(k);
    return { angle: Math.atan2(y, x) / RAD + near, away: Math.hypot(x, y) };
  });

/** How far Venus stands from the Sun in our sky; east of it, she shines in the evening. */
export function venus(day: number) {
  const [, v, e] = planets(day);
  const x = v.away * cos(v.angle) - e.away * cos(e.angle);
  const y = v.away * sin(v.angle) - e.away * sin(e.angle);
  const sunward = e.angle + 180;
  return turn(Math.atan2(y, x) / RAD - sunward + 180) - 180;
}

const TIDE = 12.4206;

/** Two high waters a day, chasing the Moon; higher when she is new or full. */
export function tide(day: number) {
  const { lon, lat } = moonPlace(since(day, 12));
  const { ra } = equator(lon, lat);
  const midnight = 280.461 + 0.98564737 * since(day) + 180;
  const first = (turn(ra - midnight) / 347.81) * 24 + 1.6;
  const reach = 1.5 + 0.55 * cos(2 * moonAge(day - 1.5));
  const start = ((first % TIDE) + TIDE) % TIDE;
  const highs = [start, start + TIDE].filter((h) => h < 24);
  return {
    highs,
    reach,
    at: (hour: number) => reach * Math.cos(((hour - start) / TIDE) * 2 * Math.PI),
  };
}
