/** Tomorrow, Saturday 15 May. One entry an hour from 6:00 to 20:00. */
export const FIRST_HOUR = 6;
export const LAST_HOUR = 20;
export const LESSON = { from: 11, to: 13 };

/** Wave height in metres, trough to crest. */
const WAVES = [0.9, 0.8, 0.7, 0.7, 0.6, 0.6, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.3, 1.2];
/** Wind in knots. Until noon it comes off the land, then off the sea. */
const WIND = [4, 5, 5, 6, 6, 6, 7, 8, 11, 14, 16, 17, 15, 12, 9];
const SEA_BREEZE = 13;

export const HOURS = WIND.map((wind, i) => ({
  hour: FIRST_HOUR + i,
  wind,
  offLand: FIRST_HOUR + i < SEA_BREEZE,
}));

/** Metres of water on the beach. High at 13:54, 12 hours 24 from one high tide to the next. */
export const tideAt = (hour: number) =>
  2.75 + 1.85 * Math.cos(((hour - 13.9) / 12.4) * 2 * Math.PI);

export const waveAt = (hour: number) => {
  const at = Math.min(WAVES.length - 1, Math.max(0, hour - FIRST_HOUR));
  const i = Math.min(WAVES.length - 2, Math.floor(at));
  return WAVES[i] + (WAVES[i + 1] - WAVES[i]) * (at - i);
};

export const tideWord = (hour: number) => {
  const tide = tideAt(hour);
  const rising = tideAt(hour + 0.1) > tide;
  if (tide < 1.1) return "low";
  if (tide > 4.4) return "high";
  return rising ? "coming in" : "going out";
};

export const verdict = (hour: number) => {
  if (hour < 10) return "The water is far out. A long walk with a board, and not much to push you.";
  if (hour < 11) return "Nearly. We carry the boards down now and put the suits on.";
  if (hour <= 13)
    return "This is why we go at eleven: the smallest waves of the day, sand under your feet and the wind still off the land.";
  if (hour < 16) return "High water. The waves break close to the beach, short and steep.";
  return "The sea breeze has made it messy. Good for watching, with chips.";
};

export type Course = {
  id: string;
  name: string;
  text: string;
  lessons: number;
  pounds: number;
  starts: { day: string; time: string; taken: number }[];
};

/** Eight people and two teachers in every group. Times follow the tide, about 50 minutes later a day. */
export const GROUP = 8;

export const COURSES: Course[] = [
  {
    id: "first",
    name: "First wave",
    text: "Two hours, one tide. Most people get to their feet once, and then want another go.",
    lessons: 1,
    pounds: 45,
    starts: [
      { day: "Sat 15 May", time: "11:00", taken: 3 },
      { day: "Sun 16 May", time: "11:50", taken: 6 },
      { day: "Wed 19 May", time: "14:20", taken: 2 },
      { day: "Sat 22 May", time: "16:50", taken: 4 },
    ],
  },
  {
    id: "weekend",
    name: "Weekend",
    text: "Saturday you fall off. Sunday you know why. Same group, same teachers, both days.",
    lessons: 2,
    pounds: 84,
    starts: [
      { day: "22 and 23 May", time: "16:50", taken: 5 },
      { day: "29 and 30 May", time: "10:15", taken: 1 },
    ],
  },
  {
    id: "week",
    name: "Five days",
    text: "Monday to Friday. By Thursday you turn, by Friday you choose your own waves.",
    lessons: 5,
    pounds: 195,
    starts: [
      { day: "17 to 21 May", time: "12:40", taken: 7 },
      { day: "31 May to 4 June", time: "11:55", taken: 2 },
    ],
  },
];

/** The school's soft boards, smallest first. */
export const BOARDS = [
  { name: "6′0″", cm: 183, litres: 48 },
  { name: "7′0″", cm: 213, litres: 62 },
  { name: "7′6″", cm: 229, litres: 74 },
  { name: "8′0″", cm: 244, litres: 88 },
  { name: "9′0″", cm: 274, litres: 108 },
];

/** A first board needs about a litre for each kilo and some length over your head. */
export const boardFor = (cm: number, kilos: number, stoodBefore: boolean) => {
  const litres = kilos * (stoodBefore ? 0.8 : 0.95);
  const length = cm + (stoodBefore ? 15 : 35);
  const fit = BOARDS.findIndex((b) => b.litres >= litres && b.cm >= length);
  return fit < 0 ? BOARDS.length - 1 : fit;
};

/** Wetsuits by height; a good deal over the usual weight for that height means one size up. */
const SUITS = [
  { name: "Kids 10", to: 138, kilos: 36 },
  { name: "Kids 12", to: 150, kilos: 46 },
  { name: "Kids 14", to: 160, kilos: 57 },
  { name: "S", to: 168, kilos: 68 },
  { name: "M", to: 177, kilos: 80 },
  { name: "L", to: 185, kilos: 92 },
  { name: "XL", to: 193, kilos: 104 },
  { name: "XXL", to: 999, kilos: 999 },
];
export const suitFor = (cm: number, kilos: number) =>
  (SUITS.find((s) => cm <= s.to && kilos <= s.kilos) ?? SUITS[SUITS.length - 1]).name;
