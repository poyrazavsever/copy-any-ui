/** Stations along one line. `at` is how many minutes the fast train needs from the first one. */
export const STATIONS = [
  { id: "marrow", name: "Marrow Bay", at: 0 },
  { id: "linden", name: "Linden", at: 40 },
  { id: "osterby", name: "Osterby", at: 80 },
  { id: "stenholm", name: "Stenholm", at: 120 },
  { id: "kyle", name: "Kyle End", at: 160 },
];

export const DAYS = [
  { id: "12", short: "Wed", long: "Wednesday 12 May" },
  { id: "13", short: "Thu", long: "Thursday 13 May" },
  { id: "14", short: "Fri", long: "Friday 14 May" },
  { id: "15", short: "Sat", long: "Saturday 15 May" },
  { id: "16", short: "Sun", long: "Sunday 16 May" },
];

/** Every stop on the way costs twenty minutes, which is also one carriage in the drawing. */
export const CARRIAGE = 20;

/** `leaves` is minutes after midnight, `rate` is cents for each twenty minutes on board. */
const SERVICES = [
  { id: "r1", leaves: 432, stops: 0, rate: 600, coach: 4, seat: 23 },
  { id: "r2", leaves: 485, stops: 4, rate: 180, coach: 9, seat: 51 },
  { id: "r3", leaves: 580, stops: 2, rate: 300, coach: 2, seat: 12 },
  { id: "r4", leaves: 672, stops: 1, rate: 400, coach: 6, seat: 37 },
];

export type Trip = { from: string; to: string; day: string; people: number; train: string };

/** What is filled in when the app opens. */
export const TRIP: Trip = { from: "marrow", to: "stenholm", day: "12", people: 2, train: "r1" };

export type Train = {
  id: string;
  leaves: number;
  arrives: number;
  minutes: number;
  stops: number;
  cents: number;
  coach: number;
  seat: number;
};

export const station = (id: string) => STATIONS.find((s) => s.id === id) ?? STATIONS[0];
export const day = (id: string) => DAYS.find((d) => d.id === id) ?? DAYS[0];

/** The trains between two stations. Replace this with your timetable. */
export function trainsFor(from: string, to: string): Train[] {
  const direct = Math.abs(station(from).at - station(to).at);
  return SERVICES.map(({ rate, ...service }) => {
    const minutes = direct + service.stops * CARRIAGE;
    const cents = (minutes / CARRIAGE) * rate;
    return { ...service, minutes, arrives: service.leaves + minutes, cents };
  });
}

/** 432 becomes 07:12 */
export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** 160 becomes 2 h 40 min */
export const lasting = (minutes: number) =>
  [minutes >= 60 && `${Math.floor(minutes / 60)} h`, minutes % 60 > 0 && `${minutes % 60} min`]
    .filter(Boolean)
    .join(" ");

export const stopsWord = (stops: number) =>
  stops === 0 ? "direct" : stops === 1 ? "1 stop" : `${stops} stops`;

export const money = (cents: number) => `€${(cents / 100).toFixed(2)}`;
