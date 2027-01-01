/** What you can say without answering, and what the caller then does. */
export type Answer = "down" | "wait" | "next";
/** Where the visit stands: still ringing, or what was asked. `in` means the parcel is indoors. */
export type Visit = "rings" | Answer | "in";

export const SENTENCES: { id: Answer; words: string }[] = [
  { id: "down", words: "Put it by the door, please." },
  { id: "wait", words: "One moment, I am coming." },
  { id: "next", words: "Could you take it next door?" },
];

/** Title and line under the picture for every stage of the visit. */
export const STAGES: Record<Visit, [title: string, line: string]> = {
  rings: ["A courier is here", "Rang at 18:42, with one parcel"],
  down: ["Parcel by the door", "Put down at 18:43"],
  wait: ["The courier waits", "You said you are coming"],
  next: ["Gone next door", "The parcel is at number 12"],
  in: ["All quiet", "You took the parcel in"],
};

/** The same visit as a line of the day. */
export const DIARY: Record<Visit, string> = {
  rings: "At the door now",
  down: "Put a parcel down",
  wait: "Waiting at the door",
  next: "Took a parcel to number 12",
  in: "Brought a parcel, it is in",
};

/** Minutes since midnight. */
export const NOW = 18 * 60 + 42;
export const MORNING = 7 * 60 + 30;

export type Moment = { at: number; who: string; what: string };
export const MOMENTS: Moment[] = [
  { at: 468, who: "Runa", what: "Left, door locked" },
  { at: 570, who: "Window cleaner", what: "Rang, nobody home" },
  { at: 664, who: "Courier", what: "Put a parcel down" },
  { at: 805, who: "Runa", what: "Took the parcel in" },
  { at: 970, who: "Jonas", what: "Came home, used the code" },
];
/** When a parcel stood outside: from, to. */
export const OUTSIDE = { from: 664, to: 805 };

export type When = "Always" | "Day" | "Never";
export const WHENS: When[] = ["Always", "Day", "Never"];
export const TONES = ["Two bells", "Knock", "Low hum"];

export type Rules = {
  people: { name: string; when: When }[];
  tone: string;
  quiet: { on: boolean; from: number; to: number };
  /** Left and right edge of what the camera may see, in the units of the drawn scene. */
  seen: { left: number; right: number };
};

export const RULES: Rules = {
  people: [
    { name: "Runa", when: "Always" },
    { name: "Jonas", when: "Always" },
    { name: "Ulla", when: "Day" },
  ],
  tone: "Two bells",
  quiet: { on: true, from: 22 * 60, to: 7 * 60 },
  seen: { left: 14, right: 515 },
};

export const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

export const spell = (minutes: number) => `${Math.floor(minutes / 60)} h ${minutes % 60} min`;

/**
 * The place for the real doorbell. Each is called once, when you do it on the screen;
 * until something is connected nothing is heard, filmed or unlocked.
 */
export const doorbell = {
  answer: (_talking: boolean) => {},
  say: (_sentence: Answer) => {},
  open: () => {},
};
