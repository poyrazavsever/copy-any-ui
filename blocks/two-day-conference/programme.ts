// Talks, rooms and tickets in one place. Times are minutes after midnight.
export type DayId = "thu" | "fri";
export const days: Record<DayId, { name: string; number: string }> = {
  thu: { name: "Thursday", number: "26" },
  fri: { name: "Friday", number: "27" },
};

export type Talk = {
  id: string;
  day: DayId;
  room: "Big room" | "Small room";
  from: number;
  to: number;
  title: string;
  who: string;
};

const at = (h: number, m: number) => h * 60 + m;

export const talks: Talk[] = [
  {
    id: "chair",
    day: "thu",
    room: "Big room",
    from: at(9, 30),
    to: at(10, 15),
    title: "The chair that came back",
    who: "Ruben Castellanos",
  },
  {
    id: "half",
    day: "thu",
    room: "Big room",
    from: at(10, 45),
    to: at(11, 30),
    title: "Delete half of it",
    who: "Saoirse Quill",
  },
  {
    id: "train",
    day: "thu",
    room: "Small room",
    from: at(10, 45),
    to: at(11, 30),
    title: "Read it from a train",
    who: "Haru Nishida",
  },
  {
    id: "maps",
    day: "thu",
    room: "Big room",
    from: at(11, 45),
    to: at(12, 30),
    title: "Maps for people in a hurry",
    who: "Thandeka Mbele",
  },
  {
    id: "street",
    day: "thu",
    room: "Small room",
    from: at(14, 0),
    to: at(15, 30),
    title: "Workshop: draw your street",
    who: "Thandeka Mbele",
  },
  {
    id: "button",
    day: "thu",
    room: "Big room",
    from: at(14, 30),
    to: at(15, 15),
    title: "A button is a promise",
    who: "Yassin Benali",
  },
  {
    id: "manual",
    day: "thu",
    room: "Big room",
    from: at(15, 45),
    to: at(16, 30),
    title: "The manual nobody skipped",
    who: "Klara Lindqvist",
  },
  {
    id: "slow",
    day: "fri",
    room: "Big room",
    from: at(9, 30),
    to: at(10, 15),
    title: "Slow software",
    who: "Luca Ferrante",
  },
  {
    id: "colour",
    day: "fri",
    room: "Big room",
    from: at(10, 45),
    to: at(11, 30),
    title: "Colour without a screen",
    who: "Linh Dao",
  },
  {
    id: "toaster",
    day: "fri",
    room: "Small room",
    from: at(10, 45),
    to: at(12, 15),
    title: "Workshop: open a toaster",
    who: "Luca Ferrante",
  },
  {
    id: "boats",
    day: "fri",
    room: "Big room",
    from: at(11, 45),
    to: at(12, 30),
    title: "Boats, still drawn by hand",
    who: "Pieter Hoekstra",
  },
  {
    id: "night",
    day: "fri",
    room: "Big room",
    from: at(14, 0),
    to: at(14, 45),
    title: "Ask the night shift",
    who: "Samuel Adeyemi",
  },
  {
    id: "ugly",
    day: "fri",
    room: "Small room",
    from: at(14, 15),
    to: at(15, 0),
    title: "Ugly first",
    who: "Emre Tunalı",
  },
  {
    id: "keep",
    day: "fri",
    room: "Big room",
    from: at(15, 45),
    to: at(16, 30),
    title: "What we keep",
    who: "Joaquín Reis",
  },
];

export const START = at(9, 30);
export const END = at(16, 30);
export const clock = (m: number) => `${Math.floor(m / 60)}.${String(m % 60).padStart(2, "0")}`;
export const clash = (a: Talk, b: Talk) =>
  a.id !== b.id && a.day === b.day && a.from < b.to && b.from < a.to;

/** Your talks of one day, with a lane for each so that clashing ones stand side by side. */
export function plan(stars: string[], day: DayId) {
  const mine = talks
    .filter((t) => t.day === day && stars.includes(t.id))
    .sort((a, b) => a.from - b.from);
  const lanes: number[] = [];
  return mine.map((t) => {
    let lane = lanes.findIndex((end) => end <= t.from);
    if (lane < 0) lane = lanes.length;
    lanes[lane] = t.to;
    return { ...t, lane, clash: mine.some((o) => clash(t, o)) };
  });
}

export function pairs(stars: string[], day: DayId) {
  const mine = plan(stars, day);
  return mine.flatMap((a, i) =>
    mine
      .slice(i + 1)
      .filter((b) => clash(a, b))
      .map((b) => [a, b] as const),
  );
}

export function asText(stars: string[]) {
  const out = ["Mendable, Gasworks Hall, Corrimoor"];
  for (const d of ["thu", "fri"] as const) {
    out.push("", `${days[d].name} ${days[d].number} June`);
    const mine = plan(stars, d);
    if (!mine.length) out.push("Nothing chosen yet");
    for (const t of mine)
      out.push(
        `${clock(t.from)} to ${clock(t.to)}  ${t.title}, ${t.who}, ${t.room}${t.clash ? " (clash)" : ""}`,
      );
  }
  return out.join("\n");
}

export type TicketId = "both" | DayId;
export const tickets: Record<TicketId, { name: string; price: number; left: number }> = {
  both: { name: "Both days", price: 240, left: 41 },
  thu: { name: "Thursday only", price: 140, left: 9 },
  fri: { name: "Friday only", price: 140, left: 3 },
};
export const DINNER = 28;
