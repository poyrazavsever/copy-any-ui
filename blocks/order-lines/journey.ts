import { clock, type Parcel, type Point, stations } from "./data";

/*
 * The forecast is made from what is known at minute `t` and nothing else. What has happened is
 * fixed. What is happening now drifts from the plan towards the truth, so a late van bends its
 * line while you watch, and everything after it moves along.
 */

export type State = {
  /** One time for each point of the parcel: real behind us, expected ahead of us. */
  times: number[];
  /** Index of the last point passed, -1 before the start. */
  passed: number;
  km: number;
  /** km an hour, 0 while standing still. */
  speed: number;
  arrival: number;
  late: number;
  /** The sheet changed by this mood, used to swap the sentence softly. */
  mood: "before" | "moving" | "stopped" | "held" | "done";
};

const ease = (k: number) => k * k * (3 - 2 * k);

export function look(parcel: Parcel, t: number): State {
  const p = parcel.points;
  let passed = -1;
  while (passed + 1 < p.length && p[passed + 1].real <= t) passed++;

  const times = p.map((x) => x.real);
  if (passed < p.length - 1) {
    const next = p[passed + 1];
    const from = passed < 0 ? null : p[passed];
    let due: number;
    if (!from) {
      due = Math.max(next.plan, t);
    } else {
      const known = from.real - from.plan;
      // a van waits for its planned time, so an early stop does not leave early
      const hope = next.leaves
        ? Math.max(next.plan, from.real + Math.min(20, next.plan - from.plan))
        : next.plan + known;
      if (next.leaves) due = next.real > hope ? Math.max(hope, t) : hope;
      else due = hope + (next.real - hope) * ease((t - from.real) / (next.real - from.real));
      due = Math.max(due, t);
    }
    times[passed + 1] = due;
    for (let i = passed + 2; i < p.length; i++) {
      const gap = p[i].plan - p[i - 1].plan;
      times[i] = p[i].leaves
        ? Math.max(p[i].plan, times[i - 1] + Math.min(20, gap))
        : times[i - 1] + gap;
    }
  }

  const last = p.length - 1;
  const arrival = times[last];
  const late = Math.round(arrival - p[last].plan);
  let km = p[0].km;
  let speed = 0;
  let mood: State["mood"] = "before";
  if (passed === last) {
    km = p[last].km;
    mood = "done";
  } else if (passed >= 0) {
    const a = p[passed];
    const b = p[passed + 1];
    if (b.leaves) {
      km = a.km;
      mood = parcel.trouble?.at === a.at && t > b.plan + 4 ? "held" : "stopped";
    } else {
      // the van makes its way so that the drawn line always passes through it
      const k = (t - a.real) / (times[passed + 1] - a.real);
      km = a.km + (b.km - a.km) * Math.min(1, k);
      speed = (Math.abs(b.km - a.km) / (times[passed + 1] - a.real)) * 60;
      mood = "moving";
    }
  }
  return { times, passed, km, speed, arrival, late, mood };
}

/** What the parcel is doing, in two sentences. */
export function tell(parcel: Parcel, s: State, t: number): [string, string] {
  const p = parcel.points;
  const who = parcel.subject;
  const plural = parcel.id === "boots";
  const is = plural ? "are" : "is";
  const it = plural ? "They" : "It";
  const last = p[p.length - 1];
  const place = (x: Point) => stations[x.at].name;
  const minutes = (n: number) => `${n} ${n === 1 ? "minute" : "minutes"}`;

  if (s.mood === "before") {
    return [
      `${who} ${is} still ${parcel.id === "coat" ? "on your hook" : `on the shelf in ${place(p[0])}`}.`,
      `${it} ${plural ? "leave" : "leaves"} at ${clock(s.times[0])}.`,
    ];
  }
  if (s.mood === "done") {
    const off = Math.round(last.real - last.plan);
    const how =
      off > 4 ? `, ${minutes(off)} late` : off < -2 ? `, ${minutes(-off)} early` : ", on time";
    return [`${who} ${is} ${parcel.end}.`, `${it} got there at ${clock(last.real)}${how}.`];
  }
  const eta =
    s.late > 4
      ? `Now expected ${parcel.end} at ${clock(s.arrival)}.`
      : `Expected ${parcel.end} at ${clock(s.arrival)}.`;
  const here = p[s.passed];
  const next = p[s.passed + 1];
  if (s.mood === "moving") {
    return [
      `${who} ${is} between ${place(here)} and ${place(next)}, doing ${Math.round(s.speed)} km an hour.`,
      eta,
    ];
  }
  if (s.mood === "held") {
    const why = parcel.trouble?.at === here.at ? ` ${parcel.trouble.why}` : "";
    return [
      `${who} ${is} stuck in ${place(here)}${why}, ${minutes(Math.round(t - next.plan))} past the time to go.`,
      eta,
    ];
  }
  return [
    `${who} ${is} being sorted in ${place(here)} until ${clock(s.times[s.passed + 1])}.`,
    eta,
  ];
}
