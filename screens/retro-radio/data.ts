import type { SleeveName } from "./sleeve";

export type Track = { title: string; seconds: number };
export type Station = {
  id: string;
  name: string;
  /** Place on the dial, in megahertz. */
  at: number;
  /** What is on when you tune in: which song, and how far it is. */
  on: { track: number; at: number };
  record: { title: string; band: string; year: number; sleeve: SleeveName; tracks: Track[] };
};

/** Replace with your own stations, from low to high. Everything here is made up. */
export const STATIONS: Station[] = [
  {
    id: "slow",
    name: "Slow Sunday",
    at: 88.5,
    on: { track: 1, at: 64 },
    record: {
      title: "Second Coffee",
      band: "The Marigold Six",
      year: 1973,
      sleeve: "sunrise",
      tracks: [
        { title: "Slippers", seconds: 188 },
        { title: "Butter Side Up", seconds: 214 },
        { title: "Nobody Called", seconds: 241 },
        { title: "Back to Bed", seconds: 172 },
      ],
    },
  },
  {
    id: "road",
    name: "Long Road",
    at: 93.2,
    on: { track: 0, at: 91 },
    record: {
      title: "Amber Miles",
      band: "Low Valley Band",
      year: 1974,
      sleeve: "road",
      tracks: [
        { title: "Windows Down", seconds: 226 },
        { title: "Last Pump for Miles", seconds: 197 },
        { title: "Dust on the Dash", seconds: 254 },
        { title: "Home by Dark", seconds: 205 },
      ],
    },
  },
  {
    id: "bus",
    name: "Night Bus",
    at: 97.7,
    on: { track: 2, at: 35 },
    record: {
      title: "Round the Ring Road",
      band: "Otis Fennimore",
      year: 1976,
      sleeve: "rings",
      tracks: [
        { title: "Top Deck", seconds: 233 },
        { title: "Exact Change", seconds: 186 },
        { title: "Two Stops Early", seconds: 219 },
        { title: "Night Driver", seconds: 268 },
      ],
    },
  },
  {
    id: "kitchen",
    name: "Kitchen Dance",
    at: 102.3,
    on: { track: 3, at: 48 },
    record: {
      title: "Mind the Lino",
      band: "Carla and the Spoons",
      year: 1978,
      sleeve: "wave",
      tracks: [
        { title: "Socks Only", seconds: 178 },
        { title: "Turn It Up, Dear", seconds: 203 },
        { title: "Pan Lid", seconds: 165 },
        { title: "One More Then Bed", seconds: 247 },
      ],
    },
  },
];

/** The ends of the printed band, far enough out that you never see them. */
export const DIAL = { from: 82, to: 109 };
/** The station that is on when the app opens. */
export const FIRST = 1;
