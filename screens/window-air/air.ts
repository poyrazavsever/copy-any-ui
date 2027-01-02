import type { Reading, Room } from "./data";

/** Above this the air is stuffy. Outside it is about 420 ppm. */
export const STUFFY = 1000;
export const DAMP = 60;
const OUTSIDE = { ppm: 420, humidity: 45 };
/** Good enough to shut the window again. */
const FRESH = { ppm: 600, humidity: 55 };
/** With the window wide open, two thirds of the stale air is gone after these minutes. */
const SWAP = 5;
/** What one person adds to a shut room, in ppm a minute. */
const BREATH = 3.5;

export const isStuffy = (room: Room) => Math.round(room.ppm) >= STUFFY;
export const isDamp = (room: Room) => Math.round(room.humidity) > DAMP;

/** The room some minutes later. An open window pulls it towards the air outside. */
export function later(room: Room, minutes: number, now: number): Room {
  if (room.open === 0 && room.people === 0) return room;
  const keep = Math.exp((-minutes * room.open) / SWAP);
  const ppm = room.open
    ? OUTSIDE.ppm + (room.ppm - OUTSIDE.ppm) * keep
    : room.ppm + room.people * BREATH * minutes;
  const humidity = OUTSIDE.humidity + (room.humidity - OUTSIDE.humidity) * keep;
  const stays = room.stays.map((stay, i): [number, number] =>
    room.people > 0 && i === room.stays.length - 1 ? [stay[0], now] : stay,
  );
  return { ...room, ppm, humidity, stays, log: [...room.log, [now, ppm]] };
}

/** How long the window should stay open, in whole minutes. 0 is fresh. */
export function minutesLeft(room: Room, open = room.open || 1) {
  const swaps = (now: number, outside: number, fresh: number) =>
    now <= fresh ? 0 : Math.log((now - outside) / (fresh - outside));
  const most = Math.max(
    swaps(room.ppm, OUTSIDE.ppm, FRESH.ppm),
    swaps(room.humidity, OUTSIDE.humidity, FRESH.humidity),
  );
  return Math.ceil((most * SWAP) / open);
}

/** What to do with this window, in words. */
export function advice(room: Room, now: number): [state: string, action: string] {
  const left = minutesLeft(room);
  if (room.open > 0)
    return left > 0
      ? [`Shut it in ${left} min`, "The air is changing."]
      : ["Shut it now", "The air is fresh. Keep the warmth."];
  if (isStuffy(room)) return ["Stuffy in here", `Open up for ${left} min.`];
  if (isDamp(room)) return ["Damp in here", `Open up for ${left} min.`];
  if (room.people === 0) return ["Good air", "You can leave it shut."];
  const good = (STUFFY - room.ppm) / (room.people * BREATH);
  return ["Good air", `Open again around ${clock(Math.round((now + good) / 5) * 5)}.`];
}

/** The room that needs somebody first: fresh ones to shut, then stuffy, then damp. */
export function nextRoom(rooms: Room[]) {
  const shut = rooms.filter((room) => room.open === 0);
  return (
    rooms.find((room) => room.open > 0 && minutesLeft(room) === 0) ??
    shut.filter(isStuffy).sort((a, b) => b.ppm - a.ppm)[0] ??
    shut.filter(isDamp).sort((a, b) => b.humidity - a.humidity)[0] ??
    rooms.find((room) => room.open > 0)
  );
}

/** The ppm at any minute, on a smooth line that never swings past a reading. */
export function ppmAt(log: Reading[], at: number) {
  const i = Math.max(
    1,
    log.findIndex(([time]) => time >= at),
  );
  const a = log[i - 1];
  const b = log[i];
  if (!a || !b) return log[0]?.[1] ?? OUTSIDE.ppm;
  const slope = (p?: Reading, q?: Reading) => (p && q ? (q[1] - p[1]) / (q[0] - p[0] || 1) : 0);
  const own = slope(a, b);
  const lean = (side: number) =>
    side * own <= 0 ? 0 : Math.sign(own) * Math.min(Math.abs(side + own) / 2, 3 * Math.abs(own));
  const wide = b[0] - a[0] || 1;
  const t = Math.min(1, Math.max(0, (at - a[0]) / wide));
  const from = lean(slope(log[i - 2], a)) * wide;
  const to = lean(slope(b, log[i + 1])) * wide;
  const rest = 1 - t;
  return (
    a[1] * (1 + 2 * t) * rest * rest +
    from * t * rest * rest +
    b[1] * t * t * (3 - 2 * t) -
    to * t * t * rest
  );
}

/** Every stretch of the day with stuffy air. */
export function stuffyTimes(log: Reading[], now: number) {
  const times: { from: number; to: number; worst: number }[] = [];
  for (let at = 0; at <= now; at++) {
    const ppm = ppmAt(log, at);
    const last = times[times.length - 1];
    if (ppm < STUFFY) continue;
    if (last && last.to === at - 1) {
      last.to = at;
      last.worst = Math.max(last.worst, ppm);
    } else times.push({ from: at, to: at, worst: ppm });
  }
  return times;
}

export const show = (ppm: number) =>
  String(Math.round(ppm / 10) * 10).replace(/(\d)(\d{3})$/, "$1,$2");
export const clock = (at: number) =>
  `${String(Math.floor(at / 60) % 24).padStart(2, "0")}:${String(Math.floor(at) % 60).padStart(2, "0")}`;
export function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ") || "0 min";
}
