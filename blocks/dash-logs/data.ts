export type Steps = { network: number; signIn: number; database: number; answer: number };
export type Call = {
  id: number;
  /** Seconds since midnight. */
  t: number;
  method: "GET" | "POST" | "DELETE";
  path: string;
  code: number;
  steps: Steps;
  ms: number;
  key: string;
  request: object;
  reply: object | null;
};
export type Key = { id: string; name: string; tail: string };

export const keys: Key[] = [
  { id: "ferry", name: "Ferry timetable app", tail: "7f2k" },
  { id: "kites", name: "Kite school website", tail: "q81d" },
  { id: "tests", name: "Our own tests", tail: "m05x" },
];

/** From here on a call counts as slow. */
export const SLOW = 400;
export const WINDOW = 60;
export const START = 14 * 3600 + 32 * 60 + 21;

export const stepNames: [keyof Steps, string][] = [
  ["network", "Network"],
  ["signIn", "Sign-in"],
  ["database", "Database"],
  ["answer", "Answer"],
];

export const meaning: Record<number, string> = {
  200: "Answered",
  201: "Created",
  204: "Removed",
  400: "Question not understood",
  401: "Key not accepted",
  404: "Place not known",
  429: "Too many calls from this key",
  500: "Failed on our side",
};

const places = ["bergen", "tromso", "galway", "porto", "gdansk", "aarhus", "brest", "turku"];
const two = (n: number) => String(n).padStart(2, "0");
export const clock = (t: number) =>
  `${two(Math.floor(t / 3600) % 24)}:${two(Math.floor(t / 60) % 60)}`;
export const fullClock = (t: number) => `${clock(t)}:${two(t % 60)}`;
export const minuteOf = (c: Call) => Math.floor(c.t / 60);
export const failed = (c: Call) => c.code >= 400;
export const thousands = (n: number) => n.toLocaleString("en-GB");

/** The same number always gives the same chances, so server and browser agree. */
function chances(seed: number) {
  let a = Math.imul(seed + 11, 0x9e3779b1);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** One sample call. `dead` is a key that was stopped and is still being used. */
export function sampleCall(id: number, t: number, dead: string | null = null): Call {
  const r = chances(id);
  const between = (from: number, to: number) => Math.round(from + r() * (to - from));
  const place = places[between(0, places.length - 1)];
  const kind = r();
  const luck = r();
  const key = keys[r() < 0.5 ? 0 : r() < 0.65 ? 1 : 2];
  const minute = Math.floor(t / 60) - 14 * 60;
  const jam = minute >= 4 && minute <= 8;

  let method: Call["method"] = "GET";
  let path = `/v1/now/${place}`;
  let body: object | undefined;
  let code = 200;
  let reply: object | null = {
    place,
    temperature: between(2, 15),
    wind: { from: "SW", metres_per_second: between(2, 14) },
    sky: "broken cloud",
  };
  if (kind < 0.34) {
    path = `/v1/forecast/${place}`;
    reply = {
      place,
      hours: 48,
      next: [
        { at: "15:00", temperature: 9, rain_mm: 0.2 },
        { at: "16:00", temperature: 8, rain_mm: 1.1 },
      ],
    };
  } else if (kind < 0.56) {
    path = `/v1/rain/${place}`;
    reply = { place, next_hour_mm: between(0, 4), starts_in_minutes: between(5, 50) };
  } else if (kind < 0.62) {
    path = "/v1/stations";
    reply = { count: places.length, stations: places.slice(0, 4) };
  } else if (kind < 0.7) {
    method = "POST";
    path = "/v1/alerts";
    body = { place, when: "wind_above", metres_per_second: 14 };
    code = 201;
    reply = { alert: `al_${1000 + id}`, place, active: true };
  } else if (kind < 0.73) {
    method = "DELETE";
    path = `/v1/alerts/al_${1000 + between(1, 400)}`;
    code = 204;
    reply = null;
  }

  const steps: Steps = {
    network: between(14, 42),
    signIn: between(4, 13),
    database: between(18, kind < 0.34 ? 120 : 70),
    answer: between(4, 26),
  };
  if (jam && luck < 0.62) steps.database = between(620, 1850);
  else if (luck > 0.975) steps.database = between(430, 760);

  const fail = (to: number, why: string) => {
    code = to;
    reply = { error: meaning[to], hint: why };
  };
  if (key.id === dead) fail(401, "This key was stopped. Use the new one.");
  else if (jam && luck < 0.3) fail(500, "The database gave no answer in time.");
  else if (luck > 0.74 && luck < 0.76) fail(429, "60 calls a minute are allowed.");
  else if (luck > 0.6 && luck < 0.617 && kind > 0.73) {
    path = "/v1/now/atlantis";
    fail(404, "See /v1/stations for all places.");
  }
  if (code === 401 || code === 429) steps.database = 0;

  return {
    id,
    t,
    method,
    path,
    code,
    steps,
    ms: steps.network + steps.signIn + steps.database + steps.answer,
    key: key.id,
    request: { method, path, key: `wr_…${key.tail}`, ...(body ? { body } : {}) },
    reply,
  };
}

/** The hour before the page was opened. */
export const firstCalls: Call[] = (() => {
  const list: Call[] = [];
  const first = Math.floor(START / 60) - WINDOW + 1;
  for (let m = first; m <= first + WINDOW - 1; m++) {
    const r = chances(m);
    const wave = 5.2 + 2.4 * Math.sin((m - first) / 5.5) + 1.6 * Math.sin((m - first) / 2.1);
    const rush = m >= 843 && m <= 848 ? 3.4 : 0;
    let n = Math.max(1, Math.min(12, Math.round(wave + rush + r() * 2.6 - 1)));
    const last = m === first + WINDOW - 1;
    if (last) n = 3;
    for (let i = 0; i < n; i++) {
      const t = m * 60 + Math.floor(((i + r() * 0.8) / n) * (last ? 21 : 60));
      list.push(sampleCall(list.length + 1, t));
    }
  }
  return list;
})();

/** Words like "slow", "failed", "rain" or "404". Every word has to fit. */
export function fits(call: Call, words: string) {
  return words
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => {
      if (w === "failed" || w === "error" || w === "errors") return failed(call);
      if (w === "slow") return call.ms >= SLOW;
      if (w === "fine" || w === "ok") return !failed(call);
      return `${call.method} ${call.path} ${call.code} ${meaning[call.code]}`
        .toLowerCase()
        .includes(w);
    });
}
