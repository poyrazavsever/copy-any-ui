export type Topic = "Huts" | "Walks";

export type Story = {
  id: string;
  title: string;
  /** The first sentence of the story. */
  opening: string;
  topic: Topic;
  date: string;
  dateLabel: string;
  minutes: number;
  photo: string;
  alt: string;
  size: [width: number, height: number];
  /** Which part of the photo a narrow strip shows: 0 is its left edge, 1 its right edge. */
  focus: number;
};

/** How many strips the row holds. Give every topic at least this many stories. */
export const ROW = 4;

/** Newest first. */
export const stories: Story[] = [
  {
    id: "above-the-water",
    title: "A night above the water",
    opening:
      "The boathouse creaks when the wind turns, and by midnight you know every board of it by name.",
    topic: "Huts",
    date: "2026-10-18",
    dateLabel: "18 October",
    minutes: 6,
    photo: "/blocks/journal-row/boathouse.webp",
    alt: "Wooden boathouse on stilts over a still lake, with steep mountains behind it",
    size: [1400, 1100],
    focus: 0.56,
  },
  {
    id: "last-light",
    title: "Out to the last light",
    opening:
      "We left the harbour at five with a flask, two torches and no plan beyond the lighthouse.",
    topic: "Walks",
    date: "2026-10-09",
    dateLabel: "9 October",
    minutes: 4,
    photo: "/blocks/journal-row/lighthouse.webp",
    alt: "White lighthouse on dark rocks against an orange evening sky",
    size: [1400, 858],
    focus: 0.74,
  },
  {
    id: "red-house",
    title: "The red house on the hill",
    opening:
      "You see the roof an hour before you reach it, and that hour is the best part of the walk.",
    topic: "Huts",
    date: "2026-09-27",
    dateLabel: "27 September",
    minutes: 5,
    photo: "/blocks/journal-row/red-house.webp",
    alt: "Small red wooden house alone on a grassy hill under a white sky",
    size: [1400, 1100],
    focus: 0.5,
  },
  {
    id: "around-the-lake",
    title: "Once around the lake",
    opening: "It looks like a short stroll, until the path leaves the shore and starts to climb.",
    topic: "Walks",
    date: "2026-09-14",
    dateLabel: "14 September",
    minutes: 8,
    photo: "/blocks/journal-row/lake.webp",
    alt: "Turquoise lake below green slopes and a row of bare grey peaks",
    size: [1400, 865],
    focus: 0.3,
  },
  {
    id: "without-a-plug",
    title: "Seven nights without a plug",
    opening: "On the second evening I stopped reaching for my phone and started stacking wood.",
    topic: "Huts",
    date: "2026-08-30",
    dateLabel: "30 August",
    minutes: 7,
    photo: "/blocks/journal-row/log-hut.webp",
    alt: "Old log hut with a tall chimney between pine trees",
    size: [1400, 1100],
    focus: 0.42,
  },
  {
    id: "inside-a-cloud",
    title: "Walking inside a cloud",
    opening:
      "Fog takes away the view, so you begin to notice wet bark and the sound of your own boots.",
    topic: "Walks",
    date: "2026-08-16",
    dateLabel: "16 August",
    minutes: 5,
    photo: "/blocks/journal-row/fog.webp",
    alt: "Dark fir trees on a slope, half hidden in drifting fog",
    size: [1400, 933],
    focus: 0.66,
  },
  {
    id: "wet-sand",
    title: "Ten miles of wet sand",
    opening: "At low tide the beach was as firm as a road, and there was nobody else on it.",
    topic: "Walks",
    date: "2026-08-02",
    dateLabel: "2 August",
    minutes: 6,
    photo: "/blocks/journal-row/shore.webp",
    alt: "White surf between pale sand and deep green sea, seen from above",
    size: [1000, 800],
    focus: 0.42,
  },
  {
    id: "stove",
    title: "Keep the stove going",
    opening: "Somebody has to get up at four to feed the fire, and on the first night that was me.",
    topic: "Huts",
    date: "2026-03-08",
    dateLabel: "8 March",
    minutes: 5,
    photo: "/blocks/journal-row/snow-hut.webp",
    alt: "Snow-covered timber house with lit windows, mirrored in a dark pond",
    size: [1400, 1100],
    focus: 0.34,
  },
];
