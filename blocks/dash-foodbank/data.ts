export const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export type JobId = "drive" | "sort" | "hand" | "cook";
export type Job = {
  id: JobId;
  name: string;
  /** "Could you ... on Saturday?" */
  ask: string;
  from: number;
  to: number;
  /** Places on each day, 0 means the job is not done that day. */
  places: number[];
  /** Places left open at the start, by day. */
  open: number[];
};
export const jobs: Job[] = [
  {
    id: "drive",
    name: "Drive",
    ask: "drive the van",
    from: 7,
    to: 10,
    places: [2, 2, 2, 2, 2, 3],
    open: [0, 0, 0, 0, 1, 2],
  },
  {
    id: "sort",
    name: "Sort",
    ask: "sort the food",
    from: 9,
    to: 12,
    places: [3, 3, 3, 3, 3, 5],
    open: [1, 0, 0, 0, 1, 1],
  },
  {
    id: "cook",
    name: "Kitchen",
    ask: "cook lunch",
    from: 10,
    to: 14,
    places: [2, 2, 2, 2, 2, 3],
    open: [0, 0, 1, 0, 0, 1],
  },
  {
    id: "hand",
    name: "Hand out",
    ask: "hand out food",
    from: 13,
    to: 17,
    places: [0, 5, 0, 5, 0, 6],
    open: [0, 1, 0, 0, 0, 2],
  },
];

export type Person = { id: string; name: string; can: JobId[]; free: number[]; licence: boolean };
const person = (name: string, can: string, free: string): Person => ({
  id: name,
  name,
  can: can.split(" ") as JobId[],
  free: [...free].map(Number),
  // Only somebody who has shown a driving licence can take the van.
  licence: can.includes("drive"),
});
/** Days are counted from 0, Monday, to 5, Saturday. */
export const people: Person[] = [
  person("Amadou Sarr", "drive sort", "0235"),
  person("Birgit Lund", "sort hand", "0135"),
  person("Chiara Vella", "cook hand", "1235"),
  person("Dougal Reid", "drive hand", "1345"),
  person("Esra Yalman", "sort cook", "0245"),
  person("Fumiko Arai", "hand sort", "135"),
  person("Graham Pike", "drive sort", "0124"),
  person("Halima Noor", "cook hand", "0135"),
  person("Iwan Prys", "sort drive", "1345"),
  person("Jaya Menon", "hand cook", "1245"),
  person("Karel Duda", "drive hand", "0235"),
  person("Lotte Bakker", "sort hand", "01235"),
  person("Mihai Rusu", "cook sort", "0345"),
  person("Nia Adeyemi", "hand sort", "12345"),
  person("Otis Crane", "drive cook", "1245"),
  person("Pilar Soto", "hand cook", "0135"),
  person("Quang Tran", "sort drive", "0235"),
  person("Ruta Kalnina", "sort hand", "2345"),
  person("Sefa Tuala", "hand drive", "135"),
  person("Ute Brandt", "cook hand", "01345"),
];
export const initials = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("");
export const firstName = (p: Person) => p.name.split(" ")[0];

/** One place in one shift. `asked` are people who have not answered yet. */
export type Seat = { id: string; job: JobId; day: number; who: string | null; asked: string[] };

export const jobOf = (id: JobId) => jobs.find((j) => j.id === id) as Job;
export const hours = (j: Job) => `${j.from} to ${j.to}`;

/** Why somebody does not fit a place, in plain words. Null when they do. */
export function reason(p: Person, seat: Seat, seats: Seat[]): string | null {
  const job = jobOf(seat.job);
  if (seat.job === "drive" && !p.licence) return "No driving licence on our list";
  if (!p.can.includes(seat.job)) return `Likes to ${p.can.map((c) => verbs[c]).join(" or ")}`;
  if (!p.free.includes(seat.day))
    return `Has time on ${p.free.map((d) => days[d].slice(0, 3)).join(", ")}`;
  const other = seats.find((x) => {
    const o = jobOf(x.job);
    return x.who === p.id && x.day === seat.day && o.from < job.to && job.from < o.to;
  });
  if (other) return `Already helps then: ${jobOf(other.job).name.toLowerCase()}`;
  return null;
}
export const verbs: Record<JobId, string> = {
  drive: "drive",
  sort: "sort",
  cook: "cook",
  hand: "hand out",
};
export const shiftsOf = (p: Person, seats: Seat[]) => seats.filter((x) => x.who === p.id).length;

/** The week at the start: every filled place follows the same rules as your changes. */
export const firstSeats: Seat[] = (() => {
  const seats: Seat[] = [];
  for (const day of [5, 0, 1, 2, 3, 4]) {
    for (const job of jobs) {
      for (let i = 0; i < job.places[day]; i++) {
        const seat: Seat = { id: `${job.id}${day}${i}`, job: job.id, day, who: null, asked: [] };
        if (i < job.places[day] - job.open[day]) {
          const fit = people
            .filter((p) => !reason(p, seat, seats))
            .sort((a, b) => shiftsOf(a, seats) - shiftsOf(b, seats));
          seat.who = fit[0]?.id ?? null;
        }
        seats.push(seat);
      }
    }
  }
  return seats;
})();

export type Load = { id: string; name: string; kg: number; done: boolean };
/** Kilograms in the store this morning. */
export const MORNING = 1240;
export const firstIn: Load[] = [
  { id: "i1", name: "Supermarkets", kg: 260, done: true },
  { id: "i2", name: "Bakeries", kg: 120, done: true },
  { id: "i3", name: "Allotments", kg: 80, done: false },
  { id: "i4", name: "Wholesale", kg: 180, done: false },
];
export const firstOut: Load[] = [
  { id: "o1", name: "School breakfast", kg: 52, done: true },
  { id: "o2", name: "Hot lunch", kg: 65, done: false },
  { id: "o3", name: "Bags for our guests", kg: 468, done: false },
];
export const kilos = (list: Load[], done = false) =>
  list.reduce((n, l) => n + (done && !l.done ? 0 : l.kg), 0);
