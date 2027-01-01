/** Everything about this house. Lengths in metres, measured to the middle of the walls. */
export const PRICE = 845_000;

export type RoomId = "living" | "kitchen" | "hall" | "utility" | "study" | "bath" | "two" | "main";
export type Part = "morning" | "evening";

export type Room = {
  id: RoomId;
  name: string;
  /** Left, top, width and depth on the plan. North is up. */
  box: [x: number, y: number, w: number, h: number];
  /** Where you step into the hall. */
  door: [x: number, y: number];
  photo?: { src: string; alt: string };
  about: string;
  morning: string;
  evening: string;
};

export const HALL_Y = 4.5;

export const ROOMS: Room[] = [
  {
    id: "living",
    name: "Living room",
    box: [0, 5.5, 8, 6],
    door: [7, 5.5],
    photo: {
      src: "/blocks/house-listing/living.webp",
      alt: "Living room with a grey sofa, a low timber table and tall windows on the right",
    },
    about: "The ceiling rises here, and the big windows open towards the pond.",
    morning: "Soft and even. The sun is still on the other side of the house.",
    evening: "The best hour. Sun from the west reaches the sofa.",
  },
  {
    id: "kitchen",
    name: "Kitchen",
    box: [0, 0, 6, 5.5],
    door: [6, 4.5],
    photo: {
      src: "/blocks/house-listing/kitchen.webp",
      alt: "White kitchen with a long island, four oak stools and three black lamps",
    },
    about: "An island for four, oak fronts and the sink under the side window.",
    morning: "Cool. You will want the lamps over the island until ten.",
    evening: "Low sun across the worktop while you cook.",
  },
  {
    id: "hall",
    name: "Hall",
    box: [6, 3.5, 12, 2],
    door: [12, 4.5],
    about: "Twelve metres from the front door to the kitchen, with every room off it.",
    morning: "Sun comes in through the glass of the front door.",
    evening: "Lamps on. The daylight is at the other end.",
  },
  {
    id: "utility",
    name: "Utility",
    box: [6, 0, 3, 3.5],
    door: [7.5, 3.5],
    about: "Washing machine, boiler and a wall of hooks. We spared you the picture.",
    morning: "No window. One good ceiling lamp.",
    evening: "No window. One good ceiling lamp.",
  },
  {
    id: "study",
    name: "Study",
    box: [9, 0, 4.5, 3.5],
    door: [11.2, 3.5],
    photo: {
      src: "/blocks/house-listing/study.webp",
      alt: "Study with a yellow armchair, a tall brass lamp and dark built-in cupboards",
    },
    about: "Dark cupboards along one wall. It would take a single bed if you need a third.",
    morning: "North light all day, so there is no glare on a screen.",
    evening: "Still north light, fading slowly.",
  },
  {
    id: "bath",
    name: "Bathroom",
    box: [13.5, 0, 4.5, 3.5],
    door: [15.7, 3.5],
    photo: {
      src: "/blocks/house-listing/bath.webp",
      alt: "Dark freestanding bath beside a low window with tall grass outside",
    },
    about: "A deep bath at a low window. Outside there is only long grass.",
    morning: "Sun on the bath from about seven in summer.",
    evening: "Dim and quiet, which suits it.",
  },
  {
    id: "two",
    name: "Bedroom two",
    box: [8, 5.5, 4.5, 4],
    door: [10.2, 5.5],
    photo: {
      src: "/blocks/house-listing/bed-two.webp",
      alt: "Bedroom with a white quilt, orange cushions and a red painting above the bed",
    },
    about: "Takes a double bed and two side tables with room to walk round.",
    morning: "Sun slants in from the left until late morning.",
    evening: "In shade by five. Cool for sleeping in July.",
  },
  {
    id: "main",
    name: "Main bedroom",
    box: [12.5, 5.5, 5.5, 4],
    door: [15.2, 5.5],
    photo: {
      src: "/blocks/house-listing/bed-main.webp",
      alt: "Bed with white linen against a dark padded headboard, a small lamp beside it",
    },
    about: "Dark walls, windows on two sides and the quiet end of the house.",
    morning: "Sun on the bed early. Hang a lined curtain if you sleep in.",
    evening: "Dark first. The lamps do the work here.",
  },
];

export const area = (r: Room) => r.box[2] * r.box[3];
export const TOTAL = ROOMS.reduce((sum, r) => sum + area(r), 0);
export const metres = (n: number) => `${Number(n.toFixed(2))}`;
export const pounds = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;

/** Equal monthly payments on a repayment loan at one fixed rate. */
export const monthly = (loan: number, years: number, rate: number) => {
  const i = rate / 100 / 12;
  const n = years * 12;
  return i === 0 ? loan / n : (loan * i) / (1 - (1 + i) ** -n);
};

/** Minutes on foot from the front door, at 5 km an hour. */
export const WALKS = [
  { minutes: 4, place: "Bakery", note: "Open from seven, closed on Mondays" },
  { minutes: 6, place: "Bus stop", note: "Every half hour into town" },
  { minutes: 9, place: "Primary school", note: "Along the river path, one road to cross" },
  { minutes: 13, place: "Swimming place", note: "Below the weir, steps down to the water" },
  { minutes: 18, place: "Railway station", note: "Uphill on the way home" },
];

export const FLAWS = [
  ["One bathroom for two bedrooms.", "A shower would fit in the utility room. We never did it."],
  ["The pond is work.", "Two weekends a year in waders, and a net over it in autumn."],
  ["There is no garage.", "Two cars fit beside the path. Bicycles live in the hall."],
  ["You hear the weir.", "We stopped noticing in a month. Stand outside and listen first."],
];

export const DAYS = [
  {
    id: "thu",
    name: "Thursday",
    date: "13 May",
    hours: [
      ["17:00", true],
      ["17:45", false],
      ["18:30", true],
    ],
  },
  {
    id: "sat",
    name: "Saturday",
    date: "15 May",
    hours: [
      ["10:00", false],
      ["10:45", false],
      ["11:30", true],
      ["12:15", true],
    ],
  },
  {
    id: "sun",
    name: "Sunday",
    date: "16 May",
    hours: [
      ["10:00", true],
      ["10:45", true],
      ["11:30", false],
    ],
  },
] satisfies { id: string; name: string; date: string; hours: [string, boolean][] }[];
