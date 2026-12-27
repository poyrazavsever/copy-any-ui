/*
 * What the house app knows. Time is counted in minutes from Monday 00:00 and only moves when
 * somebody rings, so the demo is the same every time. Connect your own data to `reduce`.
 */

export type BellId = "door" | "dinner" | "parcels" | "laundry" | "rent" | "plants";
export type Level = 1 | 2 | 3;

export const BELLS: { id: BellId; name: string; level: Level; note: number }[] = [
  { id: "door", name: "Front door", level: 3, note: 659.26 },
  { id: "dinner", name: "Dinner", level: 2, note: 783.99 },
  { id: "parcels", name: "Parcels", level: 2, note: 880 },
  { id: "laundry", name: "Laundry", level: 1, note: 1046.5 },
  { id: "rent", name: "Rent", level: 3, note: 523.25 },
  { id: "plants", name: "Plants", level: 1, note: 1174.66 },
];

export const LEVELS: { level: Level; name: string; swing: string }[] = [
  { level: 1, name: "Nudge", swing: "Still again in 4 seconds" },
  { level: 2, name: "Ring", swing: "Swings for 12 seconds" },
  { level: 3, name: "Can't miss", swing: "Trembles for half a minute" },
];

export type Ring = {
  id: number;
  bell: BellId;
  text: string;
  from: string;
  at: number;
  read: boolean;
  /** Put off until this minute. */
  later?: number;
};

const DAY = 1440;
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const minute = (day: number, hour: number, min = 0) => day * DAY + hour * 60 + min;
const two = (v: number) => String(v).padStart(2, "0");
export const clock = (at: number) => `${two(Math.floor((at % DAY) / 60))}:${two(at % 60)}`;
export const day = (at: number) => DAYS[Math.floor(at / DAY) % 7];
export function when(at: number, now: number) {
  const days = Math.floor(at / DAY) - Math.floor(now / DAY);
  if (days === 0) return clock(at);
  if (days === -1) return `Yesterday ${clock(at)}`;
  if (days === 1) return `Tomorrow ${clock(at)}`;
  return `${day(at)} ${clock(at)}`;
}

export type Quiet = { on: boolean; from: number; to: number };
/** Hours, and the night may run over midnight. */
export function isQuiet(q: Quiet, at: number) {
  if (!q.on || q.from === q.to) return false;
  const h = (at % DAY) / 60;
  return q.from < q.to ? h >= q.from && h < q.to : h >= q.from || h < q.to;
}

export const SNOOZE = [
  { name: "20 minutes", until: (now: number) => now + 20 },
  { name: "2 hours", until: (now: number) => now + 120 },
  { name: "Tomorrow at 8", until: (now: number) => (Math.floor(now / DAY) + 1) * DAY + 480 },
];

export type House = {
  now: number;
  rings: Ring[];
  /** Next line of the script. */
  turn: number;
  levels: Record<BellId, Level>;
  quiet: Quiet;
  /** Bells that have to swing now, with a number that changes every time. */
  strike: { key: number; bells: BellId[]; muted: BellId[]; text: string };
};

/** What happens in the demo, one line for every press of the button. */
export const SCRIPT: { hour: number; min: number; bell: BellId; text: string; from: string }[] = [
  {
    hour: 18,
    min: 31,
    bell: "parcels",
    text: "A flat box came for you. It is under the stairs",
    from: "Tove",
  },
  {
    hour: 18,
    min: 44,
    bell: "laundry",
    text: "Dark wash is done and the machine is free",
    from: "Washing machine",
  },
  {
    hour: 19,
    min: 2,
    bell: "door",
    text: "The plumber is outside for the kitchen tap",
    from: "Intercom",
  },
  {
    hour: 19,
    min: 25,
    bell: "dinner",
    text: "Five more minutes. Bring a chair from upstairs",
    from: "Ines",
  },
  {
    hour: 20,
    min: 40,
    bell: "plants",
    text: "The lemon tree wants to come in, it is 3° tonight",
    from: "Balcony",
  },
  {
    hour: 21,
    min: 15,
    bell: "rent",
    text: "Marlow has paid. Two of four shares are in",
    from: "House account",
  },
  { hour: 22, min: 20, bell: "laundry", text: "Someone left a wet towel in the drum", from: "Jun" },
  { hour: 22, min: 48, bell: "door", text: "Tove forgot the key again", from: "Intercom" },
  {
    hour: 8,
    min: 5,
    bell: "dinner",
    text: "Porridge in the pot, enough for three",
    from: "Marlow",
  },
];

const levels = Object.fromEntries(BELLS.map((b) => [b.id, b.level])) as Record<BellId, Level>;

export const START: House = {
  now: minute(3, 18, 20),
  turn: 0,
  levels,
  quiet: { on: true, from: 22, to: 7 },
  strike: { key: 0, bells: ["door"], muted: [], text: "" },
  rings: [
    {
      id: 6,
      bell: "door",
      text: "Marlow is outside without a key",
      from: "Intercom",
      at: minute(3, 18, 19),
      read: false,
    },
    {
      id: 5,
      bell: "dinner",
      text: "Lentil curry at 19:30. Are you in?",
      from: "Ines",
      at: minute(3, 18, 2),
      read: false,
    },
    {
      id: 4,
      bell: "laundry",
      text: "White wash has four minutes left",
      from: "Washing machine",
      at: minute(3, 17, 46),
      read: true,
    },
    {
      id: 3,
      bell: "parcels",
      text: "Number 16 took in a parcel for you",
      from: "Jun",
      at: minute(3, 15, 10),
      read: false,
    },
    {
      id: 2,
      bell: "rent",
      text: "Your share, £520, is due tomorrow",
      from: "House account",
      at: minute(3, 9, 0),
      read: false,
    },
    {
      id: 1,
      bell: "plants",
      text: "The fern in the hall is dry",
      from: "Tove",
      at: minute(2, 20, 30),
      read: true,
    },
  ],
};

export type Action =
  | { type: "ring" }
  | { type: "read"; id: number }
  | { type: "readAll"; bell: BellId | null }
  | { type: "snooze"; id: number; until: number }
  | { type: "wake"; id: number }
  | { type: "level"; bell: BellId; level: Level }
  | { type: "quiet"; quiet: Quiet };

export function reduce(h: House, a: Action): House {
  const change = (id: number, to: Partial<Ring>) =>
    h.rings.map((r) => (r.id === id ? { ...r, ...to } : r));
  switch (a.type) {
    case "ring": {
      const line = SCRIPT[h.turn % SCRIPT.length];
      const today = Math.floor(h.now / DAY) * DAY + line.hour * 60 + line.min;
      const now = today > h.now ? today : today + DAY;
      // Whatever was put off until before this moment comes back with it.
      const back = h.rings.filter((r) => r.later !== undefined && r.later <= now);
      const rest = h.rings.filter((r) => !back.includes(r));
      const fresh: Ring = {
        id: Math.max(...h.rings.map((r) => r.id)) + 1,
        bell: line.bell,
        text: line.text,
        from: line.from,
        at: now,
        read: false,
      };
      const woken = back.map((r) => ({ ...r, at: r.later ?? now, later: undefined, read: false }));
      const rang = [...new Set([fresh, ...woken].map((r) => r.bell))];
      const quiet = isQuiet(h.quiet, now);
      const heard = rang.filter((b) => !quiet || h.levels[b] === 3);
      return {
        ...h,
        now,
        turn: h.turn + 1,
        rings: [fresh, ...woken, ...rest].sort((x, y) => y.at - x.at),
        strike: {
          key: h.strike.key + 1,
          bells: heard,
          muted: rang.filter((b) => !heard.includes(b)),
          text: line.text,
        },
      };
    }
    case "read": {
      const ring = h.rings.find((r) => r.id === a.id);
      return { ...h, rings: change(a.id, { read: !ring?.read }) };
    }
    case "readAll":
      return {
        ...h,
        rings: h.rings.map((r) =>
          r.later === undefined && (!a.bell || r.bell === a.bell) ? { ...r, read: true } : r,
        ),
      };
    case "snooze":
      return { ...h, rings: change(a.id, { later: a.until }) };
    case "wake":
      return { ...h, rings: change(a.id, { later: undefined, read: false }) };
    case "level":
      return {
        ...h,
        levels: { ...h.levels, [a.bell]: a.level },
        strike: { key: h.strike.key + 1, bells: [a.bell], muted: [], text: "" },
      };
    case "quiet":
      return { ...h, quiet: a.quiet };
  }
}
