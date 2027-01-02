/** Times are minutes since midnight, readings are [time, ppm of CO2]. */
export type Reading = [at: number, ppm: number];
export type Room = {
  id: string;
  name: string;
  ppm: number;
  humidity: number;
  /** How far the window is open, 0 to 1. */
  open: number;
  /** How many are in the room now. */
  people: number;
  log: Reading[];
  /** When somebody was in. */
  stays: [from: number, to: number][];
};

export const NOW = 17 * 60 + 20;
export const FIRST = "living";

/** Replace with your sensors. The last reading of a log is the room's ppm now. */
export const ROOMS: Room[] = [
  {
    id: "living",
    name: "Living room",
    ppm: 1240,
    humidity: 51,
    open: 0,
    people: 2,
    log: [
      [0, 720],
      [180, 560],
      [420, 490],
      [510, 860],
      [630, 680],
      [780, 560],
      [860, 1060],
      [930, 1420],
      [942, 780],
      [950, 620],
      [1000, 980],
      [1040, 1240],
    ],
    stays: [
      [420, 510],
      [780, 1040],
    ],
  },
  {
    id: "bedroom",
    name: "Bedroom",
    ppm: 520,
    humidity: 49,
    open: 0,
    people: 0,
    log: [
      [0, 1080],
      [120, 1390],
      [240, 1610],
      [405, 1780],
      [416, 800],
      [430, 560],
      [700, 530],
      [1040, 520],
    ],
    stays: [[0, 405]],
  },
  {
    id: "kitchen",
    name: "Kitchen",
    ppm: 690,
    humidity: 54,
    open: 0,
    people: 0,
    log: [
      [0, 520],
      [400, 460],
      [440, 680],
      [600, 540],
      [730, 500],
      [780, 1130],
      [880, 860],
      [1040, 690],
    ],
    stays: [
      [405, 440],
      [730, 780],
    ],
  },
  {
    id: "bathroom",
    name: "Bathroom",
    ppm: 610,
    humidity: 71,
    open: 0,
    people: 0,
    log: [
      [0, 480],
      [440, 450],
      [465, 760],
      [600, 520],
      [1010, 470],
      [1025, 630],
      [1040, 610],
    ],
    stays: [
      [440, 465],
      [1010, 1025],
    ],
  },
];
