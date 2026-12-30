import { END, START } from "./terms";

type Key = [minute: number, colour: string];

/* The text turns from white to navy at six, when the sky is light enough for both. */
const SUNRISE = 360;
const sky: Key[] = [
  [180, "#0f1647"],
  [270, "#18237a"],
  [330, "#3a49b4"],
  [358, "#5b6acc"],
  [362, "#8e9be8"],
  [395, "#f9bdb0"],
  [420, "#ffcb66"],
  [480, "#ffd93d"],
  [660, "#ffe15a"],
];
/* What you see behind the loaf: a dark bench, the oven, then daylight. */
const room: Key[] = [
  [180, "#1d2878"],
  [236, "#1d2878"],
  [246, "#ff8a2b"],
  [274, "#ff8a2b"],
  [286, "#2c3a9c"],
  [358, "#7381dc"],
  [395, "#ffdcd0"],
  [440, "#fff3c4"],
  [660, "#fff8dc"],
];
const crust: Key[] = [
  [240, "#f4e6cb"],
  [268, "#d9812f"],
];
const under: Key[] = [
  [240, "#dcc59d"],
  [268, "#a9551a"],
];
const shine: Key[] = [
  [240, "#fffaf0"],
  [268, "#f2b266"],
];

const channels = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

function blend(keys: Key[], t: number) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [end, to] = keys[i];
    if (t > end) continue;
    const [begin, from] = keys[i - 1];
    const k = (t - begin) / (end - begin);
    const b = channels(to);
    return `rgb(${channels(from)
      .map((c, n) => Math.round(c + (b[n] - c) * k))
      .join(" ")})`;
  }
  return keys[keys.length - 1][1];
}

export const colours = (t: number) => ({
  "--sky": blend(sky, t),
  "--ink": t < SUNRISE ? "#ffffff" : "#141b4d",
  "--orb": t < SUNRISE ? "#ffe27a" : "#ff5a36",
  "--room": blend(room, t),
  "--crust": blend(crust, t),
  "--under": blend(under, t),
  "--shine": blend(shine, t),
});

/** 0 before `from`, 1 after `to`, soft in between. */
export const part = (t: number, from: number, to: number) => {
  const k = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return k * k * (3 - 2 * k);
};

export const clock = (t: number) =>
  `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

/** On a twelve hour face a minute is half a degree; 0 is straight up. */
export const onDial = (t: number, r: number) => {
  const a = ((t / 2 - 90) * Math.PI) / 180;
  return { x: Math.round(Math.cos(a) * r * 100) / 100, y: Math.round(Math.sin(a) * r * 100) / 100 };
};

/** The minute under a point, held inside the shift. */
export function minuteAt(x: number, y: number) {
  const turn = ((Math.atan2(y, x) * 180) / Math.PI + 450) % 360;
  const minute = turn * 2;
  if (minute >= START && minute <= END) return Math.round(minute / 5) * 5;
  /* The free quarter from 11 to 3: go to the nearer end. */
  const past = (minute - END + 720) % 720;
  return past < 120 ? END : START;
}
