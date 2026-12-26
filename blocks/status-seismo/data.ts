/*
 * What the page knows. In a real project this comes from your monitoring; here it is written down,
 * and every figure on the page is worked out from it.
 */

export const services = ["Texts", "Email", "Inbox", "API", "Webhooks"] as const;
export type Service = (typeof services)[number];

/** The paper starts on Monday 21 September 2026 and holds ninety days. */
const first = Date.UTC(2026, 8, 21);
export const days = 90;
/** Saturday 19 December, 14:20. */
export const now = days - 1 + (14 * 60 + 20) / 1440;

export type Incident = {
  id: string;
  title: string;
  service: Service;
  /** Days since the start of the paper. */
  at: number;
  minutes: number;
  log: [string, string][];
};

const on = (month: number, day: number, hour: number, minute: number) =>
  (Date.UTC(2026, month - 1, day, hour, minute) - first) / 86_400_000;

/** Newest first. */
export const incidents: Incident[] = [
  {
    id: "slow-texts",
    title: "Texts were late",
    service: "Texts",
    at: on(12, 12, 9, 14),
    minutes: 47,
    log: [
      ["09:14", "One phone network stops answering. Texts to it pile up."],
      ["09:31", "We send them through a second network instead."],
      ["10:01", "The pile is gone. Every text arrived, some 40 minutes late."],
    ],
  },
  {
    id: "api-errors",
    title: "The API said no",
    service: "API",
    at: on(11, 28, 2, 30),
    minutes: 22,
    log: [
      ["02:30", "A new version goes out and one in five calls fails."],
      ["02:41", "We put the old version back."],
      ["02:52", "All calls pass again. The new one now waits for a test we lacked."],
    ],
  },
  {
    id: "webhooks-stopped",
    title: "Webhooks stood still",
    service: "Webhooks",
    at: on(11, 9, 16, 5),
    minutes: 136,
    log: [
      ["16:05", "A full disk stops the webhook queue. Nobody is told."],
      ["17:12", "A customer writes to us. We make room and start it again."],
      ["18:21", "All 5,210 waiting webhooks are out. Full disks now ring a phone."],
    ],
  },
  {
    id: "inbox-blank",
    title: "The inbox stayed blank",
    service: "Inbox",
    at: on(10, 21, 11, 40),
    minutes: 9,
    log: [
      ["11:40", "A broken script leaves the inbox white in one browser."],
      ["11:44", "Three people report it within a minute."],
      ["11:49", "Fixed. Reloading the page is enough."],
    ],
  },
  {
    id: "email-stuck",
    title: "Emails got stuck",
    service: "Email",
    at: on(10, 4, 7, 2),
    minutes: 33,
    log: [
      ["07:02", "An expired certificate stops outgoing email."],
      ["07:20", "We renew it by hand."],
      ["07:35", "Everything is sent. Renewal is automatic from today."],
    ],
  },
];

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const months = ["January", "February", "March", "April", "May", "June", "July"].concat([
  "August",
  "September",
  "October",
  "November",
  "December",
]);
export function dateOf(day: number) {
  const d = new Date(first + Math.floor(day) * 86_400_000);
  return {
    weekday: weekdays[d.getUTCDay()],
    day: d.getUTCDate(),
    month: months[d.getUTCMonth()],
  };
}
export const longDate = (day: number) => {
  const d = dateOf(day);
  return `${d.weekday} ${d.day} ${d.month}`;
};
export const shortDate = (day: number) => {
  const d = dateOf(day);
  return `${d.day} ${d.month.slice(0, 3)}`;
};

export const downFor = (service: Service) =>
  incidents.reduce((sum, i) => sum + (i.service === service ? i.minutes : 0), 0);
export const uptime = (service: Service) =>
  (100 - (downFor(service) / (days * 1440)) * 100).toFixed(3);
export const lasted = (minutes: number) =>
  minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
