/** Opening hours, the night rota and everything that is worked out from them. Minutes count from midnight. */

export type PharmacyId = "vennor" | "tidemill" | "northgate" | "moreno";

export const PHARMACIES: { id: PharmacyId; name: string; street: string; phone: string }[] = [
  { id: "vennor", name: "Vennor", street: "14 Bellhouse Road", phone: "01632 960857" },
  { id: "tidemill", name: "Tidemill", street: "3 Tidemill Lane", phone: "01632 960291" },
  { id: "northgate", name: "Northgate", street: "41 Northgate", phone: "01632 960303" },
  { id: "moreno", name: "Moreno", street: "8 Cobb Hill", phone: "01632 960316" },
];

export const pharmacy = (id: PharmacyId) =>
  PHARMACIES.find((p) => p.id === id) ?? (PHARMACIES[0] as (typeof PHARMACIES)[number]);

type Shift = { until: number; who: string };
export type Day = {
  name: string;
  short: string;
  open: number;
  close: number;
  /** Who keeps the night that starts when this day closes. */
  duty: PharmacyId;
  shifts: Shift[];
};

const weekday = { open: 510, close: 1200 };
const usual: Shift[] = [
  { until: 840, who: "Petra Vennor" },
  { until: 1200, who: "Daniel Achter" },
];

export const WEEK: Day[] = [
  { name: "Monday", short: "Mon", ...weekday, duty: "northgate", shifts: usual },
  { name: "Tuesday", short: "Tue", ...weekday, duty: "tidemill", shifts: usual },
  { name: "Wednesday", short: "Wed", ...weekday, duty: "moreno", shifts: usual },
  { name: "Thursday", short: "Thu", ...weekday, duty: "vennor", shifts: usual },
  { name: "Friday", short: "Fri", ...weekday, duty: "northgate", shifts: usual },
  {
    name: "Saturday",
    short: "Sat",
    ...weekday,
    duty: "tidemill",
    shifts: [
      { until: 840, who: "Daniel Achter" },
      { until: 1200, who: "Ruth Okell" },
    ],
  },
  {
    name: "Sunday",
    short: "Sun",
    open: 600,
    close: 960,
    duty: "vennor",
    shifts: [{ until: 960, who: "Petra Vennor" }],
  },
];

export const NIGHT_PHARMACIST = "Ruth Okell";
export const DAY_MINUTES = 1440;

export const dayAt = (index: number) => WEEK[((index % 7) + 7) % 7] as Day;

/** 510 -> "8:30" */
export const clock = (min: number) =>
  `${Math.floor(min / 60) % 24}:${String(Math.floor(min % 60)).padStart(2, "0")}`;

/** 510 -> "08:30", for the sign */
export const signClock = (min: number) => clock(min).padStart(5, "0");

export type Status = {
  kind: "day" | "night" | "closed";
  /** Who is open at this moment. */
  duty: PharmacyId;
  /** Open now and on duty straight afterwards. */
  allNight: boolean;
  until: number;
  tomorrow: boolean;
  who: string;
};

export function statusAt(day: number, min: number): Status {
  const today = dayAt(day);
  if (min >= today.open && min < today.close) {
    const allNight = today.duty === "vennor";
    return {
      kind: "day",
      duty: "vennor",
      allNight,
      until: allNight ? dayAt(day + 1).open : today.close,
      tomorrow: allNight,
      who: today.shifts.find((x) => min < x.until)?.who ?? "",
    };
  }
  const evening = min >= today.close;
  const duty = evening ? today.duty : dayAt(day - 1).duty;
  return {
    kind: duty === "vennor" ? "night" : "closed",
    duty,
    allNight: false,
    until: evening ? dayAt(day + 1).open : today.open,
    tomorrow: evening,
    who: duty === "vennor" ? NIGHT_PHARMACIST : "",
  };
}

/** The big sentence, in two short lines. */
export function sentence(status: Status): [string, string] {
  if (status.kind === "closed") return ["Closed.", `Try ${pharmacy(status.duty).name}.`];
  if (status.kind === "night") return ["Open.", "Ring the bell."];
  return ["Open now.", status.allNight ? "And all night." : `Until ${clock(status.until)}.`];
}

/** 0 by day, 1 at night, sliding in between at dawn and dusk. */
export function nightAt(min: number) {
  const ramp = (from: number, to: number) => {
    const x = Math.min(1, Math.max(0, (min - from) / (to - from)));
    return x * x * (3 - 2 * x);
  };
  return min < 720 ? 1 - ramp(360, 465) : ramp(1125, 1230);
}

export type Slot = { key: number; label: string; time: string; night: boolean };

/** The next collection times, at least an hour from now and an hour apart, only while we are open. */
export function slotsFrom(day: number, min: number, count = 8): Slot[] {
  const now = day * DAY_MINUTES + min;
  const slots: Slot[] = [];
  let last = Number.NEGATIVE_INFINITY;
  for (let t = Math.ceil((now + 60) / 30) * 30; slots.length < count; t += 30) {
    const d = Math.floor(t / DAY_MINUTES);
    const m = t % DAY_MINUTES;
    const { kind } = statusAt(d, m);
    if (kind === "closed" || t - last < 60) continue;
    last = t;
    const ahead = d - day;
    slots.push({
      key: t,
      label: ahead === 0 ? "Today" : ahead === 1 ? "Tomorrow" : dayAt(d).name,
      time: clock(m),
      night: kind === "night",
    });
  }
  return slots;
}
