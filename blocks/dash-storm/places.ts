export const FIRST = 6;
export const LAST = 22;
export const START = 16;
/** Above this wind, in km/h, nobody climbs. Thunder closes the towers too. */
export const LIMIT = 36;

type Spell = { from: number; title: [string, string]; text: string };

export type Place = {
  name: string;
  /** One value an hour, 06:00 to 22:00. Rain in mm, wind in km/h, cloud and bolts 0 to 1. */
  temp: number[];
  cloud: number[];
  rain: number[];
  bolts: number[];
  wind: number[];
  /** A number in braces is a wind speed and follows the chosen unit. */
  spells: Spell[];
};

export const places: Place[] = [
  {
    name: "Noorderend",
    temp: [11, 12, 13, 15, 17, 19, 20, 21, 20, 16, 12, 12, 13, 14, 13, 12, 11],
    cloud: [0.2, 0.2, 0.25, 0.3, 0.38, 0.45, 0.52, 0.62, 0.8, 0.94, 1, 1, 0.8, 0.55, 0.4, 0.3, 0.3],
    rain: [0, 0, 0, 0, 0, 0, 0, 0, 1, 7, 14, 9, 2, 0, 0, 0, 0],
    bolts: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0.7, 1, 0.7, 0, 0, 0, 0, 0],
    wind: [8, 9, 10, 12, 14, 16, 18, 22, 34, 48, 52, 44, 30, 22, 16, 12, 10],
    spells: [
      {
        from: 6,
        title: ["Good climbing", "until two"],
        text: "Light wind and dry ladders. Start with the jobs at the top.",
      },
      {
        from: 12,
        title: ["Finish up,", "it turns at two"],
        text: "First drops around two, thunder at three. No new climbs after one.",
      },
      {
        from: 15,
        title: ["Everyone", "stays down"],
        text: "Thunder overhead and {52} at four. The towers open again at six.",
      },
      {
        from: 18,
        title: ["Open again,", "ladders are wet"],
        text: "The wind is back under the limit. Give the rungs an hour to dry.",
      },
      {
        from: 21,
        title: ["A calm night,", "nobody needed"],
        text: "It drops to {10} by ten. The rotors will hardly turn.",
      },
    ],
  },
  {
    name: "Kleiveld",
    temp: [10, 10, 10, 11, 12, 14, 15, 16, 17, 17, 17, 16, 16, 15, 14, 13, 12],
    cloud: [
      1, 1, 0.95, 0.85, 0.7, 0.55, 0.45, 0.4, 0.36, 0.34, 0.34, 0.3, 0.28, 0.26, 0.24, 0.22, 0.2,
    ],
    rain: [6, 8, 5, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    bolts: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    wind: [30, 32, 30, 28, 26, 24, 24, 22, 22, 20, 20, 18, 16, 14, 12, 12, 10],
    spells: [
      {
        from: 6,
        title: ["A wet start,", "dry by ten"],
        text: "Rain until ten but never too much wind. Do the ground checks first.",
      },
      {
        from: 10,
        title: ["Fresh, dry", "and steady"],
        text: "Around {24} at noon and easing after that. A full day of work.",
      },
      {
        from: 19,
        title: ["An easy evening", "up top"],
        text: "Clear sky and {14} at seven. There is light until half past eight.",
      },
    ],
  },
  {
    name: "Zomerdijk",
    temp: [12, 13, 15, 17, 19, 21, 22, 23, 24, 24, 23, 22, 19, 15, 14, 14, 13],
    cloud: [
      0.1, 0.1, 0.12, 0.16, 0.2, 0.25, 0.3, 0.34, 0.4, 0.46, 0.55, 0.72, 0.92, 1, 0.95, 0.7, 0.5,
    ],
    rain: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 11, 5, 0, 0],
    bolts: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 1, 0.5, 0, 0],
    wind: [6, 6, 8, 8, 10, 10, 12, 12, 14, 14, 18, 26, 40, 46, 30, 18, 12],
    spells: [
      {
        from: 6,
        title: ["Still air", "all morning"],
        text: "Only {6} at sunrise. The right day for the blade repair.",
      },
      {
        from: 13,
        title: ["Good until", "five o’clock"],
        text: "The wind picks up after four and thunder is here at six. Park the crane by five.",
      },
      {
        from: 18,
        title: ["Thunder,", "clear the towers"],
        text: "Up to {46} at seven. It has passed by nine.",
      },
      {
        from: 21,
        title: ["It has passed,", "open again"],
        text: "Wind is down to {18}. Read the lightning counters before you climb.",
      },
    ],
  },
  {
    name: "Vierhoeven",
    temp: [11, 11, 12, 13, 14, 15, 16, 16, 17, 17, 16, 15, 14, 13, 13, 12, 12],
    cloud: [
      0.6, 0.65, 0.7, 0.72, 0.7, 0.68, 0.66, 0.7, 0.74, 0.78, 0.8, 0.8, 0.76, 0.7, 0.66, 0.62, 0.6,
    ],
    rain: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    bolts: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    wind: [14, 14, 16, 18, 20, 22, 24, 26, 28, 32, 34, 32, 26, 20, 18, 16, 14],
    spells: [
      {
        from: 6,
        title: ["Grey, but", "good to climb"],
        text: "Low cloud all day and not a drop of rain. The wind builds slowly.",
      },
      {
        from: 14,
        title: ["Close to", "the limit"],
        text: "It peaks at {34} around four. Keep the radio on and stay off the blades.",
      },
      {
        from: 18,
        title: ["Easing off", "for the night"],
        text: "Down to {26} at six and falling. The cloud stays until morning.",
      },
    ],
  },
];

/** A value somewhere between two hours. */
export const at = (list: number[], hour: number) => {
  const i = Math.max(0, Math.min(list.length - 1, hour - FIRST));
  const a = Math.floor(i);
  const b = Math.min(list.length - 1, a + 1);
  return list[a] + (list[b] - list[a]) * (i - a);
};

export const spellAt = (p: Place, hour: number) =>
  [...p.spells].reverse().find((x) => x.from <= hour) ?? p.spells[0];

/** Why the towers are closed at this hour, or nothing when they are open. */
export const closedBy = (p: Place, hour: number) =>
  at(p.bolts, hour) > 0 ? "Thunder" : at(p.wind, hour) > LIMIT ? "Wind" : null;

export const clock = (h: number) => `${String(h).padStart(2, "0")}:00`;
