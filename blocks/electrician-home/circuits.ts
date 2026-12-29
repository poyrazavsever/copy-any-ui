/** One breaker, one room. Shapes and points are in the units of the floor plan, 1060 by 500. */
export type Circuit = {
  id: string;
  label: string;
  answer: string;
  rating: string;
  shape: string;
  lamp: [x: number, y: number];
  tag: [x: number, y: number];
  text: string;
  job: string;
};

export const CIRCUITS: Circuit[] = [
  {
    id: "kitchen",
    label: "Kitchen",
    answer: "The kitchen.",
    rating: "B32",
    shape: "M0 0H320V275H0Z",
    lamp: [190, 145],
    tag: [190, 208],
    text: "Often one appliance. Unplug them all, then switch the breaker on once. If it trips again, leave it off.",
    job: "socket",
  },
  {
    id: "living",
    label: "Living",
    answer: "The living room.",
    rating: "B20",
    shape: "M0 275H400V500H0Z",
    lamp: [205, 382],
    tag: [205, 322],
    text: "Often a heater or a worn extension lead. Unplug it and look at the cable. If it is damaged, replace it.",
    job: "socket",
  },
  {
    id: "hall",
    label: "Hall",
    answer: "The hall.",
    rating: "B6",
    shape: "M320 210H770V275H500V500H400V275H320Z",
    lamp: [450, 330],
    tag: [610, 243],
    text: "Often a failed bulb or a tired switch. If the switch crackles or feels warm, leave the breaker off.",
    job: "switch",
  },
  {
    id: "bath",
    label: "Bath",
    answer: "The bathroom.",
    rating: "B6",
    shape: "M320 0H480V210H320Z",
    lamp: [430, 62],
    tag: [400, 183],
    text: "Often steam in the fan or a light fitting. Leave this one off until somebody has tested it.",
    job: "fan",
  },
  {
    id: "bed1",
    label: "Bed 1",
    answer: "The big bedroom.",
    rating: "B16",
    shape: "M480 0H770V210H480Z",
    lamp: [552, 88],
    tag: [552, 150],
    text: "Often the ceiling light or its bulb. Switch it off at the wall, then try the breaker once.",
    job: "ceiling",
  },
  {
    id: "bed2",
    label: "Bed 2",
    answer: "The small bedroom.",
    rating: "B16",
    shape: "M500 275H770V500H500Z",
    lamp: [575, 372],
    tag: [575, 434],
    text: "Often a charger or a pinched lead behind the bed. Unplug everything, then try the breaker once.",
    job: "socket",
  },
  {
    id: "study",
    label: "Study",
    answer: "The study.",
    rating: "B16",
    shape: "M770 0H1060V275H770Z",
    lamp: [915, 165],
    tag: [915, 226],
    text: "Often a heater sharing one extension with everything else. Give the heater a wall socket of its own.",
    job: "socket",
  },
  {
    id: "garage",
    label: "Garage",
    answer: "The garage.",
    rating: "B20",
    shape: "M770 275H1060V500H770Z",
    lamp: [840, 318],
    tag: [945, 318],
    text: "Often damp in an outdoor socket. Leave it off until it has been opened up and tested.",
    job: "outdoor",
  },
];
