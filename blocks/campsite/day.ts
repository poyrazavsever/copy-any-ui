import type { Light, RGB } from "./tent";

/** The colours of the landscape through one June day. Everything between the hours is mixed. */
const HOURS = [6, 9, 13.5, 18.5, 20.8, 22, 23.4];

const PAINT: Record<string, string[]> = {
  "--sky-high": ["#f4c3c6", "#cfe3ec", "#a9d8ea", "#b9d4e4", "#8d8fbc", "#2f4274", "#0c1f38"],
  "--sky-low": ["#ffe9dc", "#fbeee6", "#e9f5f1", "#ffe3cf", "#ffb59a", "#c98a9b", "#2b4a66"],
  "--hill-far": ["#dfc3cf", "#bcd2d4", "#a4cbd0", "#c9b9c8", "#b77f9b", "#5d5a86", "#20405a"],
  "--hill-mid": ["#b3bdb8", "#94bfae", "#7fb8a0", "#9aae9f", "#8b6f88", "#424e74", "#17354a"],
  "--hill-near": ["#7ba892", "#6cab88", "#5aa67b", "#6f9b77", "#5c6c71", "#2c4a5c", "#102c3c"],
  "--wood": ["#3f7d62", "#2f7f59", "#287a52", "#3b7450", "#33565a", "#173a47", "#0a2430"],
  "--lake-far": ["#fbdcd6", "#d6eaee", "#b2deea", "#f6d3c4", "#f0a492", "#8b7597", "#264860"],
  "--lake-near": ["#d5c8d2", "#a7d2da", "#7cc3d4", "#a5bcc8", "#8c82a6", "#3c517a", "#14334a"],
  "--grass-far": ["#a3cf86", "#8fcb70", "#83c864", "#9cc665", "#8a9a62", "#3f6a5b", "#174438"],
  "--grass-mid": ["#7fbd68", "#72bb57", "#69b84e", "#7fb350", "#6d8653", "#2f5a4d", "#11382f"],
  "--grass-near": ["#5aa554", "#52a648", "#4aa23f", "#5a9c42", "#4c7146", "#214a40", "#0c2d27"],
  "--grass-deep": ["#3c8748", "#368a40", "#2f8739", "#3e803a", "#355c3d", "#173c36", "#082421"],
  "--leaf": ["#5c9c62", "#4f9f55", "#46994b", "#5b9450", "#4d6a55", "#214a4a", "#0d302f"],
  "--leaf-light": ["#93c184", "#83c474", "#7cc46a", "#a0bd69", "#93855f", "#335e59", "#143d3a"],
  "--petal": ["#fff4ef", "#ffffff", "#ffffff", "#fff0dc", "#f0c9bd", "#8291a8", "#4a6a7a"],
};
const SUN = ["#ffd9bd", "#fff0d2", "#fff6dc", "#ffcf96", "#ff9a6c", "#000000", "#000000"];
const AMBIENT = ["#d6c8cc", "#d9dbd6", "#dcdfda", "#d6cac4", "#a98f9c", "#50587c", "#2a3a54"];
const LANTERN = [0, 0, 0, 0, 0.18, 0.78, 1];
const STARS = [0, 0, 0, 0, 0, 0.25, 1];
const MIST = [0.85, 0.25, 0, 0, 0, 0.12, 0.3];

const hex = (s: string): RGB => [1, 3, 5].map((i) => Number.parseInt(s.slice(i, i + 2), 16)) as RGB;

function between(hour: number): [number, number] {
  const last = HOURS.length - 1;
  if (hour <= HOURS[0]) return [0, 0];
  if (hour >= HOURS[last]) return [last - 1, 1];
  const i = HOURS.findIndex((h) => h > hour) - 1;
  return [i, (hour - HOURS[i]) / (HOURS[i + 1] - HOURS[i])];
}

const number = (list: number[], [i, t]: [number, number]) => list[i] + (list[i + 1] - list[i]) * t;
const colour = (list: string[], [i, t]: [number, number]): RGB => {
  const [a, b] = [hex(list[i]), hex(list[i + 1])];
  // Mixed in squared light, so a dark and a bright tone do not meet in mud.
  return a.map((n, k) => Math.sqrt(n * n + (b[k] * b[k] - n * n) * t)) as RGB;
};

export interface Moment {
  vars: Record<string, string>;
  light: Light;
}

export function momentAt(hour: number): Moment {
  const at = between(hour);
  const vars: Record<string, string> = {};
  for (const [name, list] of Object.entries(PAINT)) {
    vars[name] = `rgb(${colour(list, at).map(Math.round)})`;
  }
  // The sun crosses the picture from left to right between six and half past nine in the evening.
  const day = (hour - 5.4) / 16.1;
  const height = Math.sin(Math.PI * Math.max(0, Math.min(1, day)));
  vars["--sun-x"] = `${(59 + day * 31).toFixed(2)}%`;
  vars["--sun-y"] = `${(35 - height * 46 + Math.max(0, day - 1) * 200).toFixed(2)}%`;
  vars["--sun"] =
    `rgb(${colour(["#fff3e6", "#fffaf0", "#fffdf6", "#fff1d8", "#ffdcc0", "#ffb59a", "#ffb59a"], at).map(Math.round)})`;
  vars["--stars"] = number(STARS, at).toFixed(3);
  vars["--mist"] = number(MIST, at).toFixed(3);
  const lantern = number(LANTERN, at);
  vars["--lantern"] = lantern.toFixed(3);
  const up = Math.max(0.12, height * 0.9);
  const x = (day - 0.5) * 1.7;
  const z = -0.42;
  const len = Math.hypot(x, up, z);
  const unit = (c: RGB) => c.map((n) => n / 255) as RGB;
  return {
    vars,
    light: {
      sun: day < 1 ? [x / len, up / len, z / len] : [0, -1, 0],
      sunColour: unit(colour(SUN, at)),
      ambient: unit(colour(AMBIENT, at)),
      lantern,
    },
  };
}
