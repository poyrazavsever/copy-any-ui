/** One road, six stops. Kilometres are counted from the port. */
export const stations = [
  { name: "Port Merrow", km: 0 },
  { name: "Halden", km: 58 },
  { name: "Brack Junction", km: 104 },
  { name: "Thornby", km: 163 },
  { name: "Oxley", km: 198 },
  { name: "Alder Row", km: 224 },
];
export const LENGTH = 224;

/** The sheet runs from six in the morning to eight at night. */
export const OPEN = 6 * 60;
export const CLOSE = 20 * 60;

const min = (clock: string) => {
  const [h, m] = clock.split(":").map(Number);
  return h * 60 + m;
};

export const clock = (m: number) => {
  const t = Math.round(m);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

/** A point on the road: when it was meant to be there and when it really was. */
export type Point = { at: number; km: number; plan: number; real: number; leaves: boolean };

const stop = (at: number, plan: string, real = plan, leaves = false): Point => ({
  at,
  km: stations[at].km,
  plan: min(plan),
  real: min(real),
  leaves,
});
const go = (at: number, plan: string, real = plan) => stop(at, plan, real, true);

export type Parcel = {
  id: "lamp" | "boots" | "coffee" | "coat";
  name: string;
  /** How the sentence starts. */
  subject: string;
  items: string[];
  where: string[];
  end: string;
  /** What happened at a stop that took longer than planned. */
  trouble?: { at: number; why: string };
  points: Point[];
};

export const parcels: Parcel[] = [
  {
    id: "lamp",
    name: "Desk lamp",
    subject: "Your desk lamp",
    items: ["Desk lamp, green", "Spare bulb, 4 W"],
    where: ["14 Quince Street", "Alder Row"],
    end: "at your door",
    trouble: { at: 2, why: "with a flat tyre" },
    points: [
      go(0, "06:40"),
      stop(1, "07:35", "07:37"),
      go(1, "08:20"),
      stop(2, "09:05", "09:04"),
      go(2, "09:30", "10:24"),
      stop(3, "10:25", "11:21"),
      go(3, "10:50", "11:41"),
      stop(4, "11:25", "12:24"),
      go(4, "11:50", "12:44"),
      stop(5, "12:45", "13:40"),
    ],
  },
  {
    id: "boots",
    name: "Winter boots",
    subject: "Your winter boots",
    items: ["Winter boots, size 41", "Wool insoles"],
    where: ["14 Quince Street", "Alder Row"],
    end: "at your door",
    points: [
      go(1, "09:40"),
      stop(2, "10:20", "10:22"),
      go(2, "10:40"),
      stop(3, "11:35", "11:34"),
      go(3, "12:05"),
      stop(4, "12:40", "12:41"),
      go(4, "15:00"),
      stop(5, "15:50", "15:48"),
    ],
  },
  {
    id: "coffee",
    name: "Coffee",
    subject: "Your coffee",
    items: ["House roast, 1 kg", "Paper filters, 100"],
    where: ["Locker 12", "Oxley station"],
    end: "in locker 12",
    points: [go(2, "07:20"), stop(3, "08:15", "08:12"), go(3, "08:30"), stop(4, "09:05", "09:01")],
  },
  {
    id: "coat",
    name: "Raincoat, going back",
    subject: "The raincoat you sent back",
    items: ["Raincoat, blue, too small"],
    where: ["Returns desk", "Port Merrow"],
    end: "at the returns desk",
    points: [
      go(5, "11:20", "11:32"),
      stop(4, "12:00", "12:11"),
      go(4, "14:10"),
      stop(3, "14:45", "14:44"),
      go(3, "15:10"),
      stop(2, "16:05", "16:09"),
      go(2, "16:30"),
      stop(1, "17:15", "17:14"),
      go(1, "18:00"),
      stop(0, "18:55", "18:52"),
    ],
  },
];
