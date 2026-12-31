import { colors } from "./theme";

export type Person = {
  id: string;
  name: string;
  /** What the person wrote about themselves. */
  about: string;
  seen: string;
  /** A cut-out portrait. Without one the first letter is shown. */
  face?: number;
  /** The picture ends inside the hair, so it has to touch the top. */
  toTop?: boolean;
  ground: string;
  pinned: boolean;
  muted: boolean;
  unread: number;
  /** Sample only: what comes back when you write, one after the other. */
  answers: string[];
};

export type Message = {
  id: string;
  mine: boolean;
  time: string;
  text?: string;
  photo?: Photo;
  /** Length of a voice note. */
  seconds?: number;
  /** The words this message answers. */
  reply?: string;
  /** Came in while the app was open, so it springs in. */
  fresh?: boolean;
};

export type Photo = { source: number; about: string; ratio: number };

const LAKE: Photo = {
  source: require("./pictures/lake.webp"),
  about: "Turquoise lake below grey mountains",
  ratio: 800 / 509,
};
const TEA: Photo = {
  source: require("./pictures/tea.webp"),
  about: "Bright green tea fields in the mist",
  ratio: 800 / 533,
};

// Sample data: replace these with your own people and messages.
export const PEOPLE: Person[] = [
  {
    id: "edda",
    name: "Edda",
    about: "Outside until dark, slow to answer",
    seen: "Online",
    face: require("./pictures/a.webp"),
    toTop: true,
    ground: colors.tealSoft,
    pinned: true,
    muted: false,
    unread: 0,
    answers: ["Ha, deal.", "Hold on, the bus is here.", "Will send more tonight."],
  },
  {
    id: "jonas",
    name: "Jonas",
    about: "Rehearsing most evenings",
    seen: "Online",
    face: require("./pictures/f.webp"),
    ground: colors.tangerine,
    pinned: true,
    muted: false,
    unread: 2,
    answers: ["Perfect, see you there.", "Can't talk, soundcheck!"],
  },
  {
    id: "grandad",
    name: "Grandad",
    about: "Call, I never hear the messages",
    seen: "Seen 9:12",
    face: require("./pictures/d.webp"),
    ground: colors.sand,
    pinned: true,
    muted: false,
    unread: 0,
    answers: ["Good. Bring an appetite.", "I am typing with one finger."],
  },
  {
    id: "lotte",
    name: "Lotte",
    about: "At my desk until five",
    seen: "Seen 12:40",
    face: require("./pictures/c.webp"),
    ground: colors.sand,
    pinned: false,
    muted: false,
    unread: 1,
    answers: ["You are the best.", "Okay, noted."],
  },
  {
    id: "samuel",
    name: "Samuel",
    about: "Reading something long",
    seen: "Seen 11:05",
    face: require("./pictures/e.webp"),
    ground: colors.tangerine,
    pinned: false,
    muted: true,
    unread: 0,
    answers: ["Let me think about it.", "Yes. Chapter nine changes everything."],
  },
  {
    id: "rafi",
    name: "Rafi",
    about: "New number, same me",
    seen: "Seen yesterday",
    face: require("./pictures/b.webp"),
    ground: colors.tealSoft,
    pinned: false,
    muted: false,
    unread: 0,
    answers: ["Sounds good!", "Give me ten minutes."],
  },
  {
    id: "tove",
    name: "Tove, flat 3",
    about: "Upstairs, left door",
    seen: "Seen Monday",
    ground: colors.teal,
    pinned: false,
    muted: false,
    unread: 0,
    answers: ["Thank you, neighbour."],
  },
];

export const THREADS: Record<string, Message[]> = {
  edda: [
    { id: "e0", mine: false, time: "Tue", photo: TEA },
    { id: "e1", mine: false, time: "Tue", text: "Tea fields this morning. You could smell them." },
    { id: "e2", mine: false, time: "13:58", photo: LAKE },
    { id: "e3", mine: false, time: "13:58", text: "We made it up to the lake" },
    { id: "e4", mine: true, time: "14:02", text: "Did you go in?" },
    { id: "e5", mine: false, time: "14:03", seconds: 8, reply: "Did you go in?" },
    { id: "e6", mine: true, time: "14:06", text: "Four seconds still counts" },
  ],
  jonas: [
    { id: "j1", mine: true, time: "13:20", text: "What time are you on tonight?" },
    { id: "j2", mine: false, time: "13:41", text: "Half past eight" },
    { id: "j3", mine: false, time: "13:41", text: "Come early, the good seats go first" },
  ],
  grandad: [
    { id: "g1", mine: false, time: "9:10", text: "Soup on Sunday, one o'clock" },
    { id: "g2", mine: true, time: "9:12", text: "I'll bring the bread" },
  ],
  lotte: [
    { id: "l1", mine: true, time: "12:31", text: "Do you still need the ladder?" },
    { id: "l2", mine: false, time: "12:38", text: "Yes, can I come at five?" },
  ],
  samuel: [
    { id: "s1", mine: true, time: "10:50", text: "Finished it last night" },
    { id: "s2", mine: false, time: "11:04", text: "No spoilers please" },
  ],
  rafi: [
    { id: "r1", mine: false, time: "Wed", text: "Table for four is booked" },
    { id: "r2", mine: true, time: "Wed", text: "See you Friday" },
  ],
  tove: [{ id: "t1", mine: false, time: "Mon", text: "Your parcel is with me" }],
};

/** One line for a message: in the list and above an answer. */
export function inShort(message: Message) {
  if (message.text) return message.text;
  return message.photo ? "Photo" : "Voice note";
}
