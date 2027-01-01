export type RoomId = "lounge" | "pine" | "birch" | "front" | "kitchen" | "nook" | "studio";
export type Seat = [x: number, y: number];
export type Room = {
  id: RoomId;
  name: string;
  /** Where it lies on the plan: x, y, width, height. */
  at: [number, number, number, number];
  /** The table (x, y, width, height) and the seats, counted from the corner of the room. */
  table: [number, number, number, number];
  seats: Seat[];
  screen: string;
  light: string;
  picture?: number;
};

/** The plan is this large; the page scales it. */
export const FLOOR = { width: 340, height: 420 };

const around = (xs: number[], ys: number[]): Seat[] =>
  ys.flatMap((y) => xs.map((x): Seat => [x, y]));

export const ROOMS: Room[] = [
  {
    id: "lounge",
    name: "Lounge",
    at: [0, 0, 150, 122],
    table: [58, 62, 38, 28],
    seats: [
      [40, 76],
      [114, 76],
      [66, 106],
      [88, 106],
    ],
    screen: "No screen",
    light: "Dim light",
    picture: require("./pictures/lounge.webp"),
  },
  {
    id: "pine",
    name: "Pine",
    at: [156, 0, 89, 122],
    table: [26, 58, 37, 37],
    seats: [
      [44, 48],
      [44, 105],
      [16, 76],
      [73, 76],
    ],
    screen: "Screen",
    light: "Daylight",
  },
  {
    id: "birch",
    name: "Birch",
    at: [251, 0, 89, 122],
    table: [26, 58, 37, 37],
    seats: [
      [44, 48],
      [44, 105],
      [16, 76],
      [73, 76],
    ],
    screen: "Screen",
    light: "Daylight",
  },
  {
    id: "front",
    name: "Front room",
    at: [0, 178, 168, 242],
    table: [74, 96, 50, 72],
    seats: [...around([42], [100, 132, 164]), ...around([70, 99, 128], [200])],
    screen: "No screen",
    light: "Daylight",
    picture: require("./pictures/front.webp"),
  },
  {
    id: "kitchen",
    name: "Kitchen",
    at: [174, 178, 166, 118],
    table: [28, 54, 110, 24],
    seats: around([42, 69, 97, 124], [91]),
    screen: "No screen",
    light: "Daylight",
    picture: require("./pictures/kitchen.webp"),
  },
  {
    id: "nook",
    name: "Nook",
    at: [174, 302, 80, 118],
    table: [27, 60, 26, 34],
    seats: [
      [40, 50],
      [40, 104],
    ],
    screen: "No screen",
    light: "Daylight",
  },
  {
    id: "studio",
    name: "Studio",
    at: [260, 302, 80, 118],
    table: [30, 50, 20, 56],
    seats: around([20, 60], [60, 78, 96]),
    screen: "Big screen",
    light: "No window",
  },
];
export const roomOf = (id: RoomId) => ROOMS.find((one) => one.id === id) as Room;

/** Times are minutes since midnight. */
export const DAY = { name: "Tuesday 9 June", from: 8 * 60, to: 18 * 60 };
export const STEP = 30;
/** When the sample opens. Use the real time in your app. */
export const NOW = 10 * 60 + 40;
/** The half hour we are in can still be taken. */
export const FIRST = Math.floor(NOW / STEP) * STEP;

export type Booking = {
  id: number;
  room: RoomId;
  start: number;
  end: number;
  mine?: boolean;
  here?: boolean;
};

const TAKEN: Record<RoomId, [number, number][]> = {
  lounge: [
    [9, 10],
    [13, 14.5],
  ],
  pine: [
    [8.5, 10],
    [10.5, 12],
    [15, 16],
  ],
  birch: [
    [10, 11],
    [11.5, 12.5],
    [14, 15],
  ],
  front: [
    [9, 12],
    [13, 14],
  ],
  kitchen: [
    [12, 13],
    [16, 17],
  ],
  nook: [
    [8, 9],
    [13.5, 15],
  ],
  studio: [
    [9.5, 11],
    [14, 17],
  ],
};

export const BOOKINGS: Booking[] = [
  ...ROOMS.flatMap((room) =>
    TAKEN[room.id].map(([from, to], index) => ({
      id: ROOMS.indexOf(room) * 10 + index,
      room: room.id,
      start: from * 60,
      end: to * 60,
    })),
  ),
  { id: 90, room: "nook", start: 630, end: 690, mine: true },
  { id: 91, room: "front", start: 900, end: 960, mine: true },
];

export const clock = (minute: number) =>
  `${Math.floor(minute / 60)}:${`${minute % 60}`.padStart(2, "0")}`;
export const span = (one: { start: number; end: number }) =>
  `${clock(one.start)} to ${clock(one.end)}`;

/** Who has the room at this minute. */
export const at = (bookings: Booking[], room: RoomId, minute: number) =>
  bookings.find((one) => one.room === room && one.start <= minute && one.end > minute);

/** Whether the room is empty for the whole time. `but` leaves one booking out, to move it. */
export const fits = (bookings: Booking[], room: RoomId, start: number, long: number, but = -1) =>
  start + long <= DAY.to &&
  !bookings.some(
    (one) => one.room === room && one.id !== but && one.start < start + long && one.end > start,
  );

/** Every start that is still possible today. */
export const starts = (bookings: Booking[], room: RoomId, long: number, but = -1) => {
  const all: number[] = [];
  for (let minute = FIRST; minute < DAY.to; minute += STEP)
    if (fits(bookings, room, minute, long, but)) all.push(minute);
  return all;
};
