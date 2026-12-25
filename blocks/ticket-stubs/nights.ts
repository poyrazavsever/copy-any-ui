export type Night = {
  key: string;
  name: string;
  what: string;
  day: string;
  time: string;
  row: string;
  seat: number;
  price: number;
  paper: string;
  ink: string;
};

export const nights: Night[] = [
  {
    key: "thunder",
    name: "Slow Thunder",
    what: "Six drummers and one very large sheet of tin",
    day: "Fri 5 March",
    time: "20:00",
    row: "C",
    seat: 14,
    price: 18,
    paper: "#ffd02b",
    ink: "#2a1a05",
  },
  {
    key: "ladder",
    name: "Moon Ladder",
    what: "Shadow puppets, for people who still look up",
    day: "Fri 12 March",
    time: "18:30",
    row: "A",
    seat: 7,
    price: 12,
    paper: "#8cc7ff",
    ink: "#12245c",
  },
  {
    key: "chair",
    name: "Bring a Chair",
    what: "A choir with no stage. You sit where you like",
    day: "Sat 20 March",
    time: "19:00",
    row: "F",
    seat: 2,
    price: 10,
    paper: "#ff9fd0",
    ink: "#4a0d33",
  },
  {
    key: "accordions",
    name: "Accordions",
    what: "Ten players, one waltz, played until it folds",
    day: "Sat 3 April",
    time: "20:00",
    row: "D",
    seat: 21,
    price: 16,
    paper: "#ff5a36",
    ink: "#2f0a04",
  },
  {
    key: "dust",
    name: "Dust",
    what: "A silent film about a road, with a live organ",
    day: "Fri 16 April",
    time: "21:00",
    row: "B",
    seat: 9,
    price: 14,
    paper: "#f7f0df",
    ink: "#2b2620",
  },
  {
    key: "piano",
    name: "Wrong Piano",
    what: "Four pianists share a piano nobody has tuned",
    day: "Sat 1 May",
    time: "20:00",
    row: "E",
    seat: 11,
    price: 16,
    paper: "#b69bff",
    ink: "#22104f",
  },
  {
    key: "tide",
    name: "Low Tide Disco",
    what: "Dancing in rubber boots, water up to the ankle",
    day: "Fri 14 May",
    time: "22:00",
    row: "G",
    seat: 30,
    price: 12,
    paper: "#ff9a2e",
    ink: "#3b1602",
  },
  {
    key: "boiler",
    name: "Goodnight, Boiler",
    what: "One last party for the old heating",
    day: "Sat 29 May",
    time: "21:00",
    row: "H",
    seat: 4,
    price: 9,
    paper: "#c6f03f",
    ink: "#1e2f06",
  },
];
