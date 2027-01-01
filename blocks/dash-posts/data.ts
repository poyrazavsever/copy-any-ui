export type Channel = "photo" | "short" | "letter";
export type Post = {
  id: number;
  /** 0 is Monday 12 April 2027. */
  day: number;
  /** Hour of the day in steps of a half. */
  time: number;
  channel: Channel;
  picture: string | null;
  text: string;
  ready: boolean;
};

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const LONG_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
export const FIRST_DATE = 12;
export const OPEN = 6;
export const CLOSE = 22;
export const LAST = CLOSE - 0.5;
/** Outside these hours the shop stays silent. */
export const QUIET = { until: 7.5, from: 20 };
/** Height of a tile, told in hours of the board. */
export const TILE = 1.6;
const GAP = 0.08;

export const channels: { id: Channel; label: string; limit: number }[] = [
  { id: "photo", label: "Photo", limit: 220 },
  { id: "short", label: "Short text", limit: 140 },
  { id: "letter", label: "Newsletter", limit: 600 },
];
export const channelOf = (id: Channel) => channels.find((c) => c.id === id) ?? channels[0];

export const pictures: { src: string; alt: string }[] = [
  { src: "/blocks/dash-posts/croissants.webp", alt: "Croissants on a baking sheet" },
  { src: "/blocks/dash-posts/rolls.webp", alt: "Glazed cinnamon rolls" },
  { src: "/blocks/dash-posts/loaf.webp", alt: "A floured loaf" },
  { src: "/blocks/dash-posts/cream.webp", alt: "Whipped butter" },
  { src: "/blocks/dash-posts/swirl.webp", alt: "A striped chocolate pastry" },
  { src: "/blocks/dash-posts/plate.webp", alt: "One croissant on a plate" },
  { src: "/blocks/dash-posts/row.webp", alt: "Small croissants in a row" },
  { src: "/blocks/dash-posts/latte.webp", alt: "Coffee in a red cup" },
];
export const altOf = (src: string) => pictures.find((p) => p.src === src)?.alt ?? "";

export const firstPosts: Post[] = [
  {
    id: 1,
    day: 0,
    time: 8,
    channel: "photo",
    picture: "/blocks/dash-posts/croissants.webp",
    text: "Monday trays. Our lamination butter stays firm at 16 degrees, so the layers stay apart when the kitchen warms up.",
    ready: true,
  },
  {
    id: 2,
    day: 0,
    time: 15,
    channel: "short",
    picture: null,
    text: "The van leaves at 5:30 tomorrow. Orders until 18:00 today are on it.",
    ready: true,
  },
  {
    id: 3,
    day: 1,
    time: 10,
    channel: "photo",
    picture: "/blocks/dash-posts/loaf.webp",
    text: "Rye for rye people: type 1150, milled last week, in 10 and 25 kg sacks.",
    ready: true,
  },
  {
    id: 4,
    day: 2,
    time: 9,
    channel: "letter",
    picture: "/blocks/dash-posts/cream.webp",
    text: "Butter day is on Friday\n\nFor one day the 10 kg box of lamination butter costs 15 percent less. You can order from Thursday noon and collect it until Saturday.\n\nBring a cool bag. It is April, but the car does not know that.",
    ready: true,
  },
  {
    id: 5,
    day: 2,
    time: 13.5,
    channel: "photo",
    picture: "/blocks/dash-posts/rolls.webp",
    text: "Cinnamon from two harvests, side by side. One is warm and woody, the other almost like orange peel. Come and smell both.",
    ready: false,
  },
  {
    id: 6,
    day: 3,
    time: 11.5,
    channel: "short",
    picture: null,
    text: "Butter day tomorrow. Orders open at noon.",
    ready: true,
  },
  {
    id: 7,
    day: 3,
    time: 17,
    channel: "photo",
    picture: "/blocks/dash-posts/swirl.webp",
    text: "How do the stripes get on? A second dough with cocoa, rolled thin, laid on top and cut with a blade.",
    ready: false,
  },
  {
    id: 8,
    day: 4,
    time: 8,
    channel: "photo",
    picture: "/blocks/dash-posts/plate.webp",
    text: "Butter day. 15 percent off the 10 kg box, today only.",
    ready: true,
  },
  {
    id: 9,
    day: 4,
    time: 14,
    channel: "short",
    picture: null,
    text: "Half of the butter is gone. We are here until six.",
    ready: false,
  },
  {
    id: 10,
    day: 5,
    time: 10.5,
    channel: "photo",
    picture: "/blocks/dash-posts/latte.webp",
    text: "Saturday at the counter: coffee is on us while we pack your order.",
    ready: true,
  },
  {
    id: 11,
    day: 6,
    time: 18,
    channel: "photo",
    picture: "/blocks/dash-posts/row.webp",
    text: "Small ones, 35 grams each. The new tin holds 24 of them and arrives on Tuesday.",
    ready: false,
  },
];

export const clock = (t: number) => `${Math.floor(t)}:${t % 1 ? "30" : "00"}`;
export const when = (p: Post) => `${LONG_DAYS[p.day]}, ${clock(p.time)}`;
export const isQuiet = (t: number) => t < QUIET.until || t >= QUIET.from;
export const nameOf = (p: Post) => {
  const line = p.text.split("\n")[0].trim();
  if (!line) return "Empty post";
  return line.length > 34 ? `${line.slice(0, 33).trimEnd()}…` : line;
};
export const tooNear = (p: Post, all: Post[]) =>
  all.filter((o) => o.id !== p.id && o.day === p.day && Math.abs(o.time - p.time) < 1);

/**
 * Where the tiles of a day stand. The one that was touched last keeps its hour,
 * the others move up or down just far enough.
 */
export function settle(posts: Post[], held: number | null): Map<number, number> {
  const places = new Map<number, number>();
  const step = TILE + GAP;
  for (let day = 0; day < 7; day++) {
    const row = posts.filter((p) => p.day === day).sort((a, b) => a.time - b.time || a.id - b.id);
    if (!row.length) continue;
    const key = Math.max(
      0,
      row.findIndex((p) => p.id === held),
    );
    const y = row.map((p) => Math.min(p.time, CLOSE - TILE));
    y[key] = Math.max(
      OPEN + key * step,
      Math.min(y[key], CLOSE - TILE - (row.length - 1 - key) * step),
    );
    for (let i = key + 1; i < row.length; i++) y[i] = Math.max(y[i], y[i - 1] + step);
    for (let i = key - 1; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] - step);
    for (let i = row.length - 1, top = CLOSE - TILE; i > key; i--, top -= step)
      y[i] = Math.min(y[i], top);
    for (let i = 0, low = OPEN; i < key; i++, low += step) y[i] = Math.max(y[i], low);
    row.forEach((p, i) => {
      places.set(p.id, y[i] - OPEN);
    });
  }
  return places;
}
