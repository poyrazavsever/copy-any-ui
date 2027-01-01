/** The stove on the upper bench, in degrees. */
export const HOT = 90;

/** Lake water at the jetty, 30 cm down, in a usual year. */
export const MONTHS = [
  { name: "January", degrees: 2 },
  { name: "February", degrees: 2 },
  { name: "March", degrees: 4 },
  { name: "April", degrees: 8 },
  { name: "May", degrees: 13 },
  { name: "June", degrees: 18 },
  { name: "July", degrees: 21 },
  { name: "August", degrees: 21 },
  { name: "September", degrees: 17 },
  { name: "October", degrees: 12 },
  { name: "November", degrees: 8 },
  { name: "December", degrees: 4 },
];
export const NOW = 2;

export const waterWord = (degrees: number) => {
  if (degrees <= 4)
    return "Down the ladder, one breath out, up again. Ten seconds count. Most people laugh.";
  if (degrees <= 9) return "Half a minute is plenty. Hands and feet complain first.";
  if (degrees <= 14) return "Fresh. Time for a few strokes along the jetty and back.";
  return "Swim as far as the buoy if you like. You will have to be called back in.";
};

export const PHASES = [
  {
    id: "heat",
    name: "Heat",
    minutes: 12,
    degrees: "90°",
    text: "Lie down if there is room. The upper bench is the hot one. Go out sooner if you want to, nobody is counting.",
  },
  {
    id: "water",
    name: "Water",
    minutes: 1,
    degrees: "4°",
    text: "Eleven steps to the ladder. Breathe out on the way in. Never dive, and never alone.",
  },
  {
    id: "rest",
    name: "Rest",
    minutes: 15,
    degrees: "20°",
    text: "The part people skip. Blanket, tea, and a look at the other side of the lake.",
  },
] as const;

/** One booking is two hours: three rounds and no hurry. */
export const SEATS = 8;
export const PRICE = { seat: 18, hut: 130, card: 150, towel: 4 };

export const DAYS = [
  { id: "thu", name: "Thu", date: "4 March", taken: [0, 2, 0, 5, 8, 6] },
  { id: "fri", name: "Fri", date: "5 March", taken: [1, 0, 3, 6, 7, 8] },
  { id: "sat", name: "Sat", date: "6 March", taken: [5, 8, 8, 4, 8, 2] },
  { id: "sun", name: "Sun", date: "7 March", taken: [0, 4, 6, 8, 3, 0] },
];
export const TIMES = ["10:00", "12:00", "14:00", "16:00", "18:00", "20:00"];

export const FIRST = [
  ["Shower, warm.", "And dry yourself. Dry skin sweats better than wet skin."],
  ["Towel under you, all of you.", "Feet too. The wood is ours, the sweat is yours."],
  ["Start low.", "The lower bench is about seventy degrees. That is a proper sauna."],
  ["Leave when you have had enough.", "That is the only rule for how long."],
  ["Drink water before, between and after.", "There is a tap at the door and tea on the stove."],
];
