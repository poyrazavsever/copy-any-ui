export const AREAS = [
  {
    id: "hall",
    lines: ["UP THE", "STAIR HALL"],
    photo: "hall",
    alt: "A folded concrete staircase crossing a tall hall",
    text: "Four floors hang on one cast stair. The lift is behind it, for suitcases and tired knees.",
  },
  {
    id: "lounge",
    lines: ["DOWN IN", "THE LOUNGE"],
    photo: "lounge",
    alt: "Pale armchairs around a daybed in a dim lounge with two lit lamps",
    text: "Low lamps, wool and no television. Coffee is on the sideboard until the last guest goes up.",
  },
  {
    id: "bar",
    lines: ["OUT BY", "THE LONG BAR"],
    photo: "bar",
    alt: "A long sofa and globe lamps in a high room lit from tall windows",
    text: "Opens at four, when the sun gets under the roof. Six beers, one good vermouth, smoked trout.",
  },
] as const;

export const ROOMS = [
  {
    id: "shore",
    lines: ["BATH WITH A VIEW", "SHORE ROOM"],
    photo: "bath",
    tone: "ink",
    alt: "A dark stone bathtub in front of a wide window over grass and water",
    text: "A stone tub at the window and the bed two steps behind it. Nothing is built between you and the water.",
    facts: ["King-size bed", "Window bath", "38 square metres", "Second floor", "Breakfast in bed"],
    price: 240,
    sleeps: 2,
  },
  {
    id: "garden",
    lines: ["KING-SIZE BED", "GARDEN ROOM"],
    photo: "bed",
    tone: "tint",
    alt: "A made bed with white linen against a dark green headboard",
    text: "The quiet side of the house. Green walls, heavy linen and a door that opens onto the birches.",
    facts: ["King-size bed", "Garden door", "26 square metres", "Ground floor", "Dogs welcome"],
    price: 175,
    sleeps: 2,
  },
  {
    id: "corner",
    lines: ["FOURTH FLOOR", "CORNER SUITE"],
    photo: "chair",
    tone: "tint",
    alt: "A reading chair and lamp between long curtains and a slate wall",
    text: "Two rooms, a slate wall and a chair people try to buy. The sofa makes up into a third bed.",
    facts: ["King-size bed", "Sofa bed", "54 square metres", "Top floor", "Rain shower"],
    price: 320,
    sleeps: 3,
  },
] as const;

export type RoomId = (typeof ROOMS)[number]["id"];

// The booking calendar covers spring 2027. Days are counted from Monday 1 March.
export const MONTHS = [
  { name: "March", days: 31, start: 0 },
  { name: "April", days: 30, start: 31 },
  { name: "May", days: 31, start: 61 },
] as const;

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const DAYS = 92;
export const WEEKEND_EXTRA = 35;
export const THIRD_GUEST = 45;

export const isWeekend = (day: number) => day % 7 === 4 || day % 7 === 5;

export function label(day: number) {
  const m = MONTHS.findLast((x) => day >= x.start) ?? MONTHS[0];
  return `${WEEKDAYS[day % 7]} ${day - m.start + 1} ${m.name}`;
}
