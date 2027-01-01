/** 0 to 3 are the columns, then the two ways out. */
export type Stage = 0 | 1 | 2 | 3 | "won" | "lost";
export type Event = { id: number; day: string; text: string };
export type Offer = {
  id: string;
  name: string;
  room: string;
  place: string;
  phone: string;
  sum: number;
  stage: Stage;
  /** The month we would build in, as a place in `months`. */
  month: number;
  owner: string;
  /** Days since we last spoke. */
  quiet: number;
  next: { text: string; day: string };
  past: Event[];
};

/** How likely an offer is once it stands in a column. This makes the forecast. */
export const stages = [
  { name: "Asked", chance: 0.1 },
  { name: "Visited", chance: 0.3 },
  { name: "Offer sent", chance: 0.6 },
  { name: "Said yes", chance: 0.9 },
] as const;
export const months = ["April", "May", "June"];
export const owners = ["Freya", "Tunde", "Marek"];
export const TODAY = "2027-03-01";
/** What the two teams can build in a spring. */
export const ROOM = 200_000;
/** After so many days without a word an offer is shown as old. */
export const OLD = 14;

type Line = [
  name: string,
  room: string,
  place: string,
  sum: number,
  stage: Stage,
  month: number,
  owner: number,
  quiet: number,
  next: string,
  day: string,
  story: string,
];
const lines: Line[] = [
  [
    "Achterberg",
    "Writing room, 9 m²",
    "Larch Close 4",
    14_200,
    0,
    1,
    0,
    2,
    "Call to fix a visit",
    "2027-03-03",
    "Wrote through the website",
  ],
  [
    "Fontaine",
    "Music room, 14 m²",
    "Hollin Way 31",
    27_500,
    0,
    2,
    1,
    5,
    "Send the sound sheet",
    "2027-03-04",
    "Saw our room at the spring fair",
  ],
  [
    "Baptiste",
    "Studio, 12 m²",
    "Fuller Row 8",
    19_800,
    0,
    2,
    2,
    1,
    "Call to fix a visit",
    "2027-03-02",
    "Neighbour of the Hallorans",
  ],
  [
    "Lindqvist",
    "Guest room, 18 m²",
    "Moor End 2",
    33_000,
    0,
    2,
    0,
    17,
    "Ask if it is still on",
    "2027-03-02",
    "Asked for a room with a shower",
  ],
  [
    "Tanaka",
    "Studio, 12 m²",
    "Osier Lane 17",
    20_500,
    1,
    1,
    2,
    4,
    "Draw the plan",
    "2027-03-05",
    "Measured, flat ground, easy access",
  ],
  [
    "Mbeki",
    "Home office, 10 m²",
    "Hollin Way 12",
    16_400,
    1,
    1,
    1,
    8,
    "Send a wood sample",
    "2027-03-03",
    "Measured, wants dark timber",
  ],
  [
    "Costa",
    "Yoga room, 20 m²",
    "Mill Bank 6",
    34_800,
    1,
    2,
    0,
    3,
    "Ask the council about height",
    "2027-03-08",
    "Measured, a tree stands close",
  ],
  [
    "Novak",
    "Workshop, 15 m²",
    "Fuller Row 41",
    23_600,
    1,
    2,
    2,
    21,
    "Second visit, with the builder",
    "2027-03-09",
    "Measured, slope of 40 cm",
  ],
  [
    "Haddad",
    "Home office, 10 m²",
    "Larch Close 19",
    17_500,
    2,
    0,
    1,
    6,
    "Ask what they think",
    "2027-03-02",
    "Offer sent with two roofs to choose from",
  ],
  [
    "Eriksen",
    "Studio, 16 m²",
    "Priory View 3",
    28_000,
    2,
    1,
    0,
    19,
    "Ring, they went quiet",
    "2027-03-01",
    "Offer sent, they compare with a brick one",
  ],
  [
    "Papadakis",
    "Garden bar, 11 m²",
    "Mill Bank 28",
    21_500,
    2,
    1,
    2,
    2,
    "Change the window side",
    "2027-03-04",
    "Offer sent, second drawing wanted",
  ],
  [
    "Halloran",
    "Studio, 12 m²",
    "Fuller Row 6",
    19_000,
    3,
    0,
    2,
    1,
    "Send the contract",
    "2027-03-02",
    "Said yes on the phone",
  ],
  [
    "Ogunleye",
    "Guest room, 18 m²",
    "Osier Lane 40",
    32_000,
    3,
    0,
    1,
    3,
    "Book the crane",
    "2027-03-05",
    "Said yes, wants to start after Easter",
  ],
  [
    "Weiss",
    "Reading room, 8 m²",
    "Moor End 15",
    13_000,
    3,
    1,
    0,
    5,
    "Collect the first payment",
    "2027-03-04",
    "Said yes, contract is back",
  ],
];

const back = (days: number) => {
  const d = new Date(Date.UTC(2027, 2, 1 - days));
  return d.toISOString().slice(0, 10);
};
export const start: Offer[] = lines.map(
  ([name, room, place, sum, stage, month, owner, quiet, text, day, story], i) => ({
    id: name.toLowerCase(),
    name,
    room,
    place,
    phone: `01632 960${540 + i * 7}`,
    sum,
    stage,
    month,
    owner: owners[owner],
    quiet,
    next: { text, day },
    past: [
      { id: 2, day: back(quiet), text: story },
      ...(Number(stage) > 0
        ? [{ id: 1, day: back(quiet + 9), text: `First call with ${owners[owner]}` }]
        : []),
    ],
  }),
);

export const pounds = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;
export const shortDay = (iso: string) =>
  iso
    ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      })
    : "No date";
export const chanceOf = (stage: Stage) =>
  stage === "won" ? 1 : stage === "lost" ? 0 : stages[stage].chance;
/** Puts a line on top of the history. */
export const tell = (o: Offer, text: string): Event[] => [
  { id: Math.max(0, ...o.past.map((p) => p.id)) + 1, day: TODAY, text },
  ...o.past,
];
export const worth = (o: Offer) => o.sum * chanceOf(o.stage);
export const total = (list: Offer[]) => list.reduce((a, o) => a + o.sum, 0);
export const expected = (list: Offer[]) => list.reduce((a, o) => a + worth(o), 0);
export const stageName = (stage: Stage) =>
  stage === "won" ? "Won" : stage === "lost" ? "Lost" : stages[stage].name;
/** One step on or back. From the last column the next step is won, from the first the one before is lost. */
export const step = (stage: Stage, by: 1 | -1): Stage => {
  if (stage === "won") return by < 0 ? 3 : stage;
  if (stage === "lost") return by > 0 ? 0 : stage;
  const to = stage + by;
  return to > 3 ? "won" : to < 0 ? "lost" : (to as Stage);
};
