export type Range = "week" | "month";

export type RangeData = {
  title: string;
  /** Average pace in seconds per kilometre. */
  pace: number;
  paceNote: string;
  total: number;
  /** Kilometres per bar. */
  km: number[];
  short: string[];
  long: string[];
  max: number;
  ticks: number[];
  pulse: number[];
  pulseAverage: number;
  minutes: number;
  /** Share of the time per effort, hardest first. */
  effort: number[];
  goal: number;
  goalNote: string;
};

export const efforts = ["Sprint", "Tempo", "Steady", "Easy"];

export const data: Record<Range, RangeData> = {
  week: {
    title: "Your week on foot",
    pace: 324,
    paceNote: "9 seconds quicker than last week",
    total: 34.6,
    km: [5.2, 0, 8.4, 3.1, 0, 6.3, 11.6],
    short: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    long: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    max: 13,
    ticks: [12, 9, 6, 3, 0],
    pulse: [52, 55, 50, 54, 51, 49, 56],
    pulseAverage: 52,
    minutes: 187,
    effort: [10, 17, 26, 47],
    goal: 77,
    goalNote: "of 45 km",
  },
  month: {
    title: "Your February on foot",
    pace: 331,
    paceNote: "21 seconds quicker than January",
    total: 126,
    km: [14.2, 18.6, 9.4, 22.1, 16.8, 24.3, 20.6],
    short: ["1–4", "5–8", "9–12", "13–16", "17–20", "21–24", "25–28"],
    long: [
      "February 1 to 4",
      "February 5 to 8",
      "February 9 to 12",
      "February 13 to 16",
      "February 17 to 20",
      "February 21 to 24",
      "February 25 to 28",
    ],
    max: 26,
    ticks: [24, 18, 12, 6, 0],
    pulse: [57, 56, 57, 54, 53, 51, 50],
    pulseAverage: 54,
    minutes: 695,
    effort: [15, 32, 21, 32],
    goal: 90,
    goalNote: "of 140 km",
  },
};

export const format = {
  pace: (v: number) => {
    const n = Math.max(0, Math.round(v));
    return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
  },
  km: (v: number) => Math.max(0, v).toFixed(1),
  pulse: (v: number) => String(Math.round(v)),
  time: (v: number) => {
    const n = Math.max(0, Math.round(v));
    return `${Math.floor(n / 60)}h ${String(n % 60).padStart(2, "0")}m`;
  },
  goal: (v: number) => `${Math.max(0, Math.round(v))}%`,
};
