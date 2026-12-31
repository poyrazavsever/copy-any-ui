export type MarkName = "bars" | "moon" | "waves" | "fold" | "rings" | "roof";

export type Sub = {
  id: string;
  name: string;
  /** What it is, in a word or two. */
  kind: string;
  mark: MarkName;
  color: string;
  /** In cents, so sums never round. */
  price: number;
  /** The day of the month the money leaves. */
  day: number;
  remind: boolean;
  cancelled: boolean;
  /** How to get out of it. */
  leave: string;
};

/** The app opens on Wednesday 14 April. */
export const TODAY = 14;
export const MONTH = {
  name: "April",
  next: "May",
  days: 30,
  /** Empty places before the 1st. */ lead: 3,
};

export const SUBS: Sub[] = [
  {
    id: "gym",
    name: "Ironroom",
    kind: "Gym",
    mark: "bars",
    color: "#FF6B40",
    price: 2990,
    day: 1,
    remind: false,
    cancelled: false,
    leave: "At the front desk, or by letter. They need two weeks.",
  },
  {
    id: "films",
    name: "Nightreel",
    kind: "Films",
    mark: "moon",
    color: "#F7D038",
    price: 1399,
    day: 23,
    remind: true,
    cancelled: false,
    leave: "In the app under Account, then Plan. It takes a minute.",
  },
  {
    id: "music",
    name: "Hum",
    kind: "Music",
    mark: "waves",
    color: "#FFA3C8",
    price: 1099,
    day: 5,
    remind: false,
    cancelled: false,
    leave: "On the website only. Your playlists stay for a year.",
  },
  {
    id: "news",
    name: "Morning Fold",
    kind: "Newspaper",
    mark: "fold",
    color: "#EDE3D3",
    price: 850,
    day: 12,
    remind: false,
    cancelled: false,
    leave: "By phone, weekdays from nine to five.",
  },
  {
    id: "words",
    name: "Wordpond",
    kind: "Languages",
    mark: "rings",
    color: "#7FB2FF",
    price: 599,
    day: 19,
    remind: false,
    cancelled: false,
    leave: "In the app under Settings. Your lessons are kept.",
  },
  {
    id: "photos",
    name: "Attic",
    kind: "Photo storage",
    mark: "roof",
    color: "#54CB88",
    price: 299,
    day: 28,
    remind: false,
    cancelled: false,
    leave: "Save your photos first. They are deleted after 30 days.",
  },
];

const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`;
export const sumOf = (subs: Sub[]) => subs.reduce((sum, sub) => sum + sub.price, 0);
export const isPaid = (sub: Sub) => sub.day <= TODAY;

export const weekday = (day: number, nextMonth = false) =>
  WEEK[(day - 1 + MONTH.lead + (nextMonth ? MONTH.days : 0)) % 7] ?? "";

/** The next time money leaves: "Friday 23 April". */
export const nextDate = (sub: Sub) =>
  `${weekday(sub.day, isPaid(sub))} ${sub.day} ${isPaid(sub) ? MONTH.next : MONTH.name}`;

/** Two days before the next payment: "21 April". */
export function remindDate(sub: Sub) {
  const day = sub.day - 2 + (isPaid(sub) ? MONTH.days : 0);
  return day > MONTH.days ? `${day - MONTH.days} ${MONTH.next}` : `${day} ${MONTH.name}`;
}
