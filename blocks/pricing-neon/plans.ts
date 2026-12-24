export type Plan = {
  name: string;
  price: number;
  /** Team sizes this plan is meant for, first and last. */
  from: number;
  to: number;
  blurb: string;
  features: string[];
  cta: string;
};

export const plans: Plan[] = [
  {
    name: "Solo",
    price: 0,
    from: 1,
    to: 1,
    blurb: "One person and a side project that deserves a real address.",
    features: ["2 apps", "50 GB of traffic", "1 GB database", "Answers on the forum"],
    cta: "Start on Solo",
  },
  {
    name: "Crew",
    price: 14,
    from: 2,
    to: 5,
    blurb: "A few friends with something people have started to use.",
    features: ["10 apps, always awake", "500 GB of traffic", "10 GB database", "Daily backups"],
    cta: "Start on Crew",
  },
  {
    name: "Studio",
    price: 39,
    from: 6,
    to: 15,
    blurb: "A working team with paying customers and a release every week.",
    features: ["30 apps in 5 regions", "2 TB of traffic", "50 GB database", "Hourly backups"],
    cta: "Start on Studio",
  },
  {
    name: "House",
    price: 99,
    from: 16,
    to: 50,
    blurb: "Several teams under one roof, with someone to call at night.",
    features: [
      "Unlimited apps",
      "10 TB of traffic",
      "250 GB database",
      "Phone line, day and night",
    ],
    cta: "Start on House",
  },
];

type Cell = string | boolean;
export const groups: { name: string; rows: [string, ...Cell[]][] }[] = [
  {
    name: "Cost",
    rows: [
      ["Each month", "$0", "$14", "$39", "$99"],
      ["Paid yearly, two months free", "$0", "$140", "$390", "$990"],
      ["People included", "1", "5", "15", "50"],
    ],
  },
  {
    name: "Running",
    rows: [
      ["Apps", "2", "10", "30", "Unlimited"],
      ["Memory per app", "256 MB", "1 GB", "2 GB", "8 GB"],
      ["Traffic a month", "50 GB", "500 GB", "2 TB", "10 TB"],
      ["Regions", "1", "2", "5", "All 9"],
      ["Always awake", false, true, true, true],
    ],
  },
  {
    name: "Data",
    rows: [
      ["Database", "1 GB", "10 GB", "50 GB", "250 GB"],
      ["Backups", false, "Daily", "Hourly", "Hourly"],
      ["Backups kept", false, "7 days", "30 days", "1 year"],
    ],
  },
  {
    name: "Help",
    rows: [
      ["Where we answer", "Forum", "Email", "Email", "Phone"],
      ["Usually within", "2 days", "1 day", "4 hours", "1 hour"],
      ["Single sign-on", false, false, true, true],
    ],
  },
];

export const planFor = (people: number) => plans.findIndex((p) => people <= p.to);
