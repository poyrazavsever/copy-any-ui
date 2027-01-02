import { AWAKE, NOW, nameOf, type Place } from "./data";
import { clock, DAY, dayOf, MINUTE, minuteOf, momentOf, offsetAt, weekday } from "./time";

export type Span = { from: number; to: number };

/** A call starts on the half hour and needs half an hour. */
export const STEP = 30 * MINUTE;

/** The awake hours of a place between two moments. */
export function awakeIn({ zone }: Place, { from, to }: Span): Span[] {
  const spans: Span[] = [];
  for (let day = dayOf(zone, from); day <= dayOf(zone, to); day += DAY) {
    const up = Math.max(from, momentOf(zone, day, AWAKE.from));
    const bed = Math.min(to, momentOf(zone, day, AWAKE.to));
    if (up < bed) spans.push({ from: up, to: bed });
  }
  return spans;
}

/** The hours when all of them are awake, from now on. */
export function sharedHours(places: Place[], day: Span): Span[] {
  const start = [{ from: Math.max(day.from, NOW), to: day.to }];
  return places
    .reduce<Span[]>(
      (left, place) =>
        left.flatMap((one) =>
          awakeIn(place, day)
            .map(({ from, to }) => ({ from: Math.max(one.from, from), to: Math.min(one.to, to) }))
            .filter(({ from, to }) => from < to),
        ),
      start,
    )
    .filter((span) => startsIn(span).length > 0);
}

export function startsIn({ from, to }: Span): number[] {
  const starts: number[] = [];
  for (let at = Math.ceil(from / STEP) * STEP; at + STEP <= to; at += STEP) starts.push(at);
  return starts;
}

export const nearest = (starts: number[], at: number) =>
  starts.reduce((best, one) => (Math.abs(one - at) < Math.abs(best - at) ? one : best), starts[0]);

/** The one place that keeps the others from talking, if there is one. */
export function inTheWay(places: Place[], day: Span) {
  for (const place of places) {
    if (place.home) continue;
    const spans = sharedHours(
      places.filter((one) => one !== place),
      day,
    );
    if (spans.length) return { place, span: spans[0] };
  }
}

const LATE = 4 * 60;

/** Two lines about this moment, for the headline. */
export function verdict(places: Place[], at: number): [string, string] {
  const off = places.filter(({ zone }) => {
    const minute = minuteOf(zone, at);
    return minute < AWAKE.from || minute >= AWAKE.to;
  });
  if (off.length === 0) return ["Good time", "for everyone"];
  if (off.length === 1) {
    const minute = minuteOf(off[0].zone, at);
    return [
      minute >= LATE && minute < AWAKE.from ? "Too early" : "Too late",
      `for ${off[0].home ? "you" : nameOf(off[0])}`,
    ];
  }
  return ["Bad time", `for ${["two", "three", "all"][off.length - 2]} of you`];
}

/** The text that is shared. A city on another day than home says so. */
export function invite(places: Place[], home: Place, at: number): string {
  const day = dayOf(home.zone, at);
  const times = places.map(({ zone, city }) => {
    const other = dayOf(zone, at) === day ? "" : `${weekday(dayOf(zone, at))} `;
    return `${other}${clock(zone, at)} ${city}`;
  });
  return `Talk on ${weekday(day)}? ${times.join(", ")}.`;
}

/** Which clocks change between now and that moment, in a sentence. */
export function clockChange(places: Place[], at: number): string {
  for (const way of [1, -1]) {
    const moved = places.filter(
      ({ zone }) => Math.sign(offsetAt(zone, at) - offsetAt(zone, NOW)) === way,
    );
    if (!moved.length) continue;
    const { zone } = moved[0];
    let before = NOW;
    while (offsetAt(zone, before + STEP) === offsetAt(zone, NOW)) before += STEP;
    const cities = moved.map(({ city }) => city).join(" and ");
    return `Clocks in ${cities} go ${way > 0 ? "forward" : "back"} on ${weekday(dayOf(zone, before + STEP))}. These times allow for it.`;
  }
  return "";
}
