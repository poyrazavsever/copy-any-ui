import type { Pose } from "./painter";
import { at } from "./works";

const DEG = Math.PI / 180;

/** The seven stops of the way down through the movement, after the assembled view at the top. */
export const stops = [
  {
    id: "layers",
    title: "Ten layers, one after another",
    text: "This is the order we take a watch apart in. Everything lifts off from the dial down, and goes back the other way. Scroll up and it does.",
  },
  {
    id: "hands",
    title: "Hands and motion work",
    text: "Two small wheel pairs under the dial slow the minute hand down to an hour hand: three to one, then four to one. A loose fit here is why hands lag or catch.",
  },
  {
    id: "balance",
    title: "Balance and hairspring",
    text: "The balance swings three quarters of a turn, out and back, and the hairspring brings it home. One speck of oil on that spring and the watch gains minutes a day.",
  },
  {
    id: "escapement",
    title: "Lever and escape wheel",
    text: "Here is the tick. Two rubies stop the wheel and let it go, one tooth at a time, and each time it gives the balance a push. We slow it down so you can see it.",
  },
  {
    id: "train",
    title: "Going train",
    text: "The centre wheel turns once an hour, the fourth once a minute, the escape wheel eight times faster still. Dry oil on these thin arbors is what stops most watches.",
  },
  {
    id: "barrel",
    title: "Barrel and mainspring",
    text: "All the power is a coiled strip of steel. In this movement it turns the barrel once in eight hours. Old springs tire and set, and the watch dies in the night.",
  },
  {
    id: "plate",
    title: "Main plate and jewels",
    text: "Every arbor ends in a synthetic ruby, because steel on ruby hardly wears. We peg each hole clean by hand and look at it under the microscope.",
  },
] as const;

export const ESCAPEMENT = stops.findIndex((s) => s.id === "escapement") + 1;

export type Box = { x: number; y: number; r: number };

/** One pose for the top of the page and one for each stop. `hero` is where the still picture lies. */
export function poses(width: number, height: number, hero: Box, wide: boolean): Pose[] {
  const unit = wide ? Math.min(height / 900, width / 1280) : Math.min(height / 470, width / 390);
  const x = wide ? width * 0.67 : width / 2;
  const y = height / 2;
  const k = wide ? 1 : 0.52;
  const stop = (p: Partial<Pose>): Pose => ({
    x,
    y,
    scale: 3.3 * unit * k,
    tilt: 56 * DEG,
    spin: -24 * DEG,
    tx: 0,
    ty: 0,
    gap: 40,
    spread: 46,
    focus: 0,
    bare: 0,
    ...p,
  });
  return [
    {
      x: hero.x,
      y: hero.y,
      scale: hero.r / 100,
      tilt: 0,
      spin: 0,
      tx: 0,
      ty: 0,
      gap: 0,
      spread: 0,
      focus: 5,
      bare: 0,
    },
    stop({
      scale: 1.92 * unit * k,
      tilt: 66 * DEG,
      spin: -30 * DEG,
      gap: 38,
      spread: 0,
      focus: 4.5,
    }),
    stop({ focus: 8.1, spin: -12 * DEG, tilt: 48 * DEG, spread: 40 }),
    stop({
      focus: 5.2,
      tx: at.balance[0],
      ty: at.balance[1],
      scale: 5.6 * unit * k,
      spin: 10 * DEG,
    }),
    stop({
      focus: 4,
      tx: at.lever[0] + 2,
      ty: at.lever[1] - 1,
      scale: 12.6 * unit * (wide ? 1 : 0.5),
      tilt: 24 * DEG,
      spin: 28 * DEG,
      bare: 1,
    }),
    stop({
      focus: 2,
      tx: 14,
      ty: 0,
      scale: 5.4 * unit * k,
      spin: -4 * DEG,
      tilt: 50 * DEG,
      spread: 60,
    }),
    stop({
      focus: 1,
      tx: at.barrel[0],
      ty: at.barrel[1],
      scale: 6.2 * unit * k,
      spin: -30 * DEG,
      spread: 64,
    }),
    stop({ focus: 0, scale: 3.1 * unit * k, spin: -48 * DEG, tilt: 46 * DEG, spread: 60 }),
  ];
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** The pose at a place between two stops; the middle of every stop is held for a while. */
export function poseAt(list: Pose[], place: number): Pose {
  const from = Math.min(list.length - 2, Math.max(0, Math.floor(place)));
  const t = ease(clamp((place - from - 0.12) / 0.76));
  const [a, b] = [list[from], list[from + 1]];
  const mix = (key: keyof Pose) => a[key] + (b[key] - a[key]) * t;
  return {
    x: mix("x"),
    y: mix("y"),
    scale: a.scale * (b.scale / a.scale) ** t,
    tilt: mix("tilt"),
    spin: mix("spin"),
    tx: mix("tx"),
    ty: mix("ty"),
    gap: mix("gap"),
    spread: mix("spread"),
    focus: mix("focus"),
    bare: mix("bare"),
  };
}
