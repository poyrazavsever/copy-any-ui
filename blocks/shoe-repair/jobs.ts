export type Part = "heel" | "half" | "full" | "stitch" | "zip";

export type Material = {
  id: string;
  name: string;
  feel: string;
  lasts: string;
  price: number;
};

export type Job = {
  name: string;
  sign: string;
  /** Working days until it is ready. 0 is the same day at one o'clock. */
  days: number;
  materials: Material[];
};

/** Every price is for the pair. */
export const JOBS: Record<Part, Job> = {
  heel: {
    name: "Heels",
    sign: "Worn slanted at the back corner? Change them before the wear reaches the boot.",
    days: 0,
    materials: [
      {
        id: "rubber",
        name: "Rubber",
        feel: "Quiet, grips when wet",
        lasts: "About a year",
        price: 14,
      },
      {
        id: "leather",
        name: "Leather, rubber corner",
        feel: "Firm, with a click",
        lasts: "About nine months",
        price: 19,
      },
      {
        id: "lug",
        name: "Cleated rubber",
        feel: "Deep grip for winter",
        lasts: "Two winters",
        price: 17,
      },
    ],
  },
  half: {
    name: "Half soles",
    sign: "Press the middle of the sole with your thumb. If it gives, it is time.",
    days: 1,
    materials: [
      {
        id: "rubber",
        name: "Thin rubber",
        feel: "Bends easily, good in rain",
        lasts: "About a year",
        price: 24,
      },
      {
        id: "leather",
        name: "Leather",
        feel: "Light, slippery when wet",
        lasts: "About nine months",
        price: 32,
      },
      {
        id: "lug",
        name: "Cleated rubber",
        feel: "Thicker, for mud and snow",
        lasts: "Two winters",
        price: 28,
      },
    ],
  },
  full: {
    name: "Full soles",
    sign: "For a sole worn through past the arch. New heels are included.",
    days: 3,
    materials: [
      {
        id: "rubber",
        name: "Rubber",
        feel: "Soft underfoot, good in rain",
        lasts: "About a year",
        price: 52,
      },
      {
        id: "leather",
        name: "Leather",
        feel: "Light, shapes to your foot",
        lasts: "About nine months",
        price: 74,
      },
      {
        id: "lug",
        name: "Cleated rubber",
        feel: "Heavier, for bad weather",
        lasts: "Two winters",
        price: 58,
      },
    ],
  },
  stitch: {
    name: "Stitching",
    sign: "A few open stitches let the water in. The whole welt is sewn again.",
    days: 1,
    materials: [
      {
        id: "linen",
        name: "Waxed linen",
        feel: "Swells and seals the holes",
        lasts: "Often outlives the sole",
        price: 18,
      },
      {
        id: "poly",
        name: "Polyester",
        feel: "Smooth, does not rot",
        lasts: "Often outlives the sole",
        price: 15,
      },
    ],
  },
  zip: {
    name: "Zips",
    sign: "Opens behind the slider? We try a new slider first. That is £6.",
    days: 2,
    materials: [
      {
        id: "metal",
        name: "Metal teeth",
        feel: "Strong, a little stiff at first",
        lasts: "Many years",
        price: 32,
      },
      {
        id: "nylon",
        name: "Nylon coil",
        feel: "Light, runs smoothly",
        lasts: "A few years",
        price: 26,
      },
    ],
  },
};

export const PARTS = Object.keys(JOBS) as Part[];
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export type Picks = Partial<Record<Part, string>>;

/** Full soles come with heels, so they replace both smaller jobs, and the other way round. */
export function pick(picks: Picks, part: Part, id: string | null): Picks {
  const next = { ...picks };
  delete next[part];
  if (id === null) return next;
  if (part === "full") {
    delete next.heel;
    delete next.half;
  }
  if (part === "heel" || part === "half") delete next.full;
  next[part] = id;
  return next;
}

export function lines(picks: Picks) {
  return PARTS.flatMap((part) => {
    const material = JOBS[part].materials.find((m) => m.id === picks[part]);
    return material ? [{ part, name: JOBS[part].name, material }] : [];
  });
}

export function total(picks: Picks) {
  return lines(picks).reduce((sum, line) => sum + line.material.price, 0);
}

/** Sundays do not count: the bench rests. */
export function ready(picks: Picks, day: number) {
  const days = Math.max(0, ...lines(picks).map((line) => JOBS[line.part].days));
  return { day: DAYS[(day + days) % 6], time: days === 0 ? "13:00" : "10:00", sameDay: days === 0 };
}
