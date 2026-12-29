export type Part = "screen" | "port" | "battery" | "camera" | "back" | "water";
export type Year = "new" | "mid" | "old";
export type Quality = "original" | "copy";
export type Verdict = "yes" | "think" | "no";

export const PARTS: Part[] = ["screen", "battery", "camera", "port", "back", "water"];

/** The five layers of the phone, front to back. Water touches all of them. */
export const LAYERS = ["screen", "port", "battery", "camera", "back"] as const;

export const YEARS: { id: Year; label: string }[] = [
  { id: "new", label: "2024 or newer" },
  { id: "mid", label: "2021 to 2023" },
  { id: "old", label: "2018 to 2020" },
];

export const VERDICTS: Record<Verdict, string> = {
  yes: "Worth it.",
  think: "Think twice.",
  no: "Not worth it.",
};

type Job = {
  name: string;
  /** Lower case, for the middle of a sentence. */
  short: string;
  what: string;
  /** Minutes at the bench. Zero means it has to stay a night. */
  minutes: number;
  price: Record<Year, number>;
  advice: Record<Year, [Verdict, string]>;
};

export const JOBS: Record<Part, Job> = {
  screen: {
    name: "Screen",
    short: "screen",
    what: "Glass and display come as one piece. We swap both.",
    minutes: 45,
    price: { new: 149, mid: 99, old: 69 },
    advice: {
      new: ["yes", "Do it soon. Cracks let water in, and that costs far more."],
      mid: ["yes", "The phone has good years left. Tired battery too? Do both in one visit."],
      old: ["no", "We sell a whole 2020 phone for £79. Put the money towards that."],
    },
  },
  battery: {
    name: "Battery",
    short: "battery",
    what: "A new cell and new seals. The job does not involve your files.",
    minutes: 30,
    price: { new: 59, mid: 49, old: 39 },
    advice: {
      new: ["think", "Check the maker's warranty first. A weak battery this early may be free."],
      mid: ["yes", "Often the cheapest way to keep a phone you still like."],
      old: ["think", "Fine for a spare phone. First check it still gets security updates."],
    },
  },
  camera: {
    name: "Camera",
    short: "camera",
    what: "A new camera module, or only the lens glass if that is all it needs.",
    minutes: 40,
    price: { new: 99, mid: 69, old: 49 },
    advice: {
      new: ["yes", "Often only the outer glass is cracked. Then you pay £35."],
      mid: ["yes", "Wipe the lens and restart first. If it still blurs, come in."],
      old: ["no", "You would pay £49 for a camera from 2020. Save it for the next phone."],
    },
  },
  port: {
    name: "Charging port",
    short: "charging port",
    what: "The small board that holds the socket is changed as one piece.",
    minutes: 35,
    price: { new: 55, mid: 45, old: 35 },
    advice: {
      new: ["yes", "It may only be pocket fluff. We pick that out first, for free."],
      mid: ["yes", "Try another cable at home. If that charges, you owe us nothing."],
      old: ["think", "If it charges wirelessly, live with it. If not, this is the cheap fix."],
    },
  },
  back: {
    name: "Back glass",
    short: "back glass",
    what: "The old glass comes off in pieces, the new one goes on in one.",
    minutes: 60,
    price: { new: 79, mid: 59, old: 45 },
    advice: {
      new: ["yes", "It keeps the seal and the resale price. Cover it with tape until then."],
      mid: ["think", "Mostly looks. A £10 case hides it, if no glass is loose."],
      old: ["no", "Buy the £10 case. We sell those too, and we mean it."],
    },
  },
  water: {
    name: "Water",
    short: "water clean",
    what: "We open it, clean every layer and dry it for a night. No new parts.",
    minutes: 0,
    price: { new: 45, mid: 45, old: 45 },
    advice: {
      new: ["yes", "Switch it off, do not charge it, skip the rice. Come today."],
      mid: ["think", "It may not wake up, and the cleaning costs £45 either way."],
      old: ["no", "Unless your photos are only on there. Then come today."],
    },
  },
};

/** What the compatible part takes off the price. Only screens and batteries have one. */
export const COPY_OFF: Partial<Record<Part, number>> = { screen: 30, battery: 15 };

export function priceOf(part: Part, year: Year, quality: Quality) {
  return JOBS[part].price[year] - (quality === "copy" ? (COPY_OFF[part] ?? 0) : 0);
}

export const OPEN = 9 * 60 + 30;
export const CLOSE = 18 * 60 + 30;

export function clock(minutes: number) {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

export const DAYS = ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** Every bench slot is one hour, so each repair on the list fits. */
export const SLOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => OPEN + n * 60);
export const TAKEN = new Set([
  "Tuesday 570",
  "Tuesday 630",
  "Tuesday 810",
  "Tuesday 1050",
  "Wednesday 690",
  "Wednesday 750",
  "Thursday 570",
  "Thursday 990",
  "Friday 750",
  "Friday 990",
  "Friday 1050",
  "Saturday 570",
  "Saturday 630",
  "Saturday 690",
  "Saturday 750",
  "Saturday 870",
  "Saturday 930",
]);

export const STOCK = [
  { name: "Tarn 9", size: "256 GB", year: 2024, work: "New screen", health: 96, price: 329 },
  { name: "Holm 4", size: "128 GB", year: 2023, work: "New back glass", health: 91, price: 219 },
  { name: "Vesk S", size: "128 GB", year: 2022, work: "New battery", health: 100, price: 159 },
  { name: "Tarn 6", size: "64 GB", year: 2021, work: "New charging port", health: 87, price: 119 },
  { name: "Holm 2", size: "64 GB", year: 2020, work: "Only cleaned", health: 82, price: 79 },
];
