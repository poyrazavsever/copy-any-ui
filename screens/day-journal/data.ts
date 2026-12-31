export type Sign = "clear" | "fair" | "cloudy" | "rain" | "storm";

export type Photo = { source: number; about: string };

export type Entry = { day: number; sign: Sign; text: string; photo?: Photo };

/** What the writing page holds. A sign is only missing while you have not picked one. */
export type Draft = { day: number; sign: Sign | null; text: string; photo?: Photo };

// Sample data: replace the month and the entries with your own.
export const MONTH = { name: "October", days: 31, startsOn: 3 }; // 0 is Monday
export const TODAY = 24;

export const QUESTIONS = [
  "What did you see today that nobody else noticed?",
  "Who made you laugh?",
  "What would you keep from today?",
  "What can wait until tomorrow?",
];

/** The sample photo the camera button puts in. Open your own library there. */
export const PHOTO: Photo = {
  source: require("./pictures/tea.webp"),
  about: "Green tea fields in the mist",
};

export const SAMPLE: Draft = {
  day: TODAY,
  sign: "fair",
  text: "Up through the tea fields before the mist had lifted. A dog walked with me for an hour, then turned round at the bridge as if it had an appointment.",
  photo: PHOTO,
};

export const ENTRIES: Entry[] = [
  {
    day: 23,
    sign: "rain",
    text: "Rain on a tin roof is louder than any alarm. I read until noon.",
  },
  { day: 22, sign: "fair", text: "Learned the word for thank you, and used it eleven times." },
  {
    day: 20,
    sign: "clear",
    text: "Washing dried in twenty minutes. Small things, very large joy.",
  },
  {
    day: 19,
    sign: "clear",
    text: "Market day. Bought a spoon I did not need from a man who carves only spoons.",
  },
  { day: 17, sign: "storm", text: "Argued on the phone about nothing. Rang back an hour later." },
  { day: 16, sign: "rain", text: "Wrote four postcards and could not remember one address." },
  { day: 14, sign: "cloudy", text: "A slow one. Soup, a nap, a walk to the corner." },
  {
    day: 13,
    sign: "fair",
    text: "New room, with a window on the yard. Somebody practises the trumpet.",
  },
  {
    day: 10,
    sign: "clear",
    text: "From the plane the beach was a pencil line. I counted nobody on it.",
    photo: { source: require("./pictures/shore.webp"), about: "A beach and green sea from above" },
  },
  {
    day: 9,
    sign: "cloudy",
    text: "Packed twice. Took out the third pair of shoes, put it back in.",
  },
  {
    day: 6,
    sign: "clear",
    text: "First snow at the lake. Runa had the lights on, we saw them long before the house.",
    photo: { source: require("./pictures/cabin.webp"), about: "A lit cabin by a lake in the snow" },
  },
  { day: 5, sign: "fair", text: "Pancakes for supper. No reason needed." },
  {
    day: 3,
    sign: "cloudy",
    text: "Drove over the pass with the radio off. The road kept looking back at us.",
    photo: { source: require("./pictures/fells.webp"), about: "A road winding below a brown fell" },
  },
  { day: 2, sign: "storm", text: "Missed the last bus and walked home soaked." },
  { day: 1, sign: "rain", text: "New book, first page. Hello." },
];

export const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const weekday = (day: number) => WEEK[(day - 1 + MONTH.startsOn) % 7];
