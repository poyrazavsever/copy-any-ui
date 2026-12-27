import type { BlockName, Tone } from "./blocks";

/* The roadmap. Order is the order on the quilt; ideas lie beside it. */
export type Status = "shipped" | "sewing" | "pinned" | "idea";
export const areas = ["Views", "Sharing", "Sync", "Phone"] as const;
export type Area = (typeof areas)[number];

export type Item = {
  id: string;
  name: string;
  area: Area;
  status: Status;
  /** Day or month, in words. Ideas have none. */
  when?: string;
  version?: string;
  /** Tasks done and all tasks, for what is being worked on. */
  tasks?: [number, number];
  note: string;
  votes: number;
  look: { block: BlockName; tones: [Tone, Tone, Tone] };
};

export const items: Item[] = [
  {
    id: "week",
    name: "Week on one page",
    area: "Views",
    status: "shipped",
    when: "9 February 2026",
    version: "1.0",
    note: "Seven days side by side, with no scrolling on a laptop. The view most of you open first.",
    votes: 212,
    look: { block: "wheel", tones: ["coral", "cream", "indigo"] },
  },
  {
    id: "shared",
    name: "Shared calendars",
    area: "Sharing",
    status: "shipped",
    when: "17 March 2026",
    version: "1.1",
    note: "Invite people to one calendar and choose who may only read it.",
    votes: 340,
    look: { block: "geese", tones: ["aqua", "indigo", "cream"] },
  },
  {
    id: "offline",
    name: "Works offline",
    area: "Sync",
    status: "shipped",
    when: "21 April 2026",
    version: "1.2",
    note: "Add and move events on a train. Changes meet again when you are back online.",
    votes: 287,
    look: { block: "nest", tones: ["mustard", "coral", "cream"] },
  },
  {
    id: "zones",
    name: "Two time zones",
    area: "Views",
    status: "shipped",
    when: "21 April 2026",
    version: "1.2",
    note: "A second column of hours for the colleague who is just waking up.",
    votes: 164,
    look: { block: "moons", tones: ["rose", "indigo", "cream"] },
  },
  {
    id: "widget",
    name: "Android widget",
    area: "Phone",
    status: "shipped",
    when: "2 June 2026",
    version: "1.3",
    note: "The next three events on your home screen, in the size you like.",
    votes: 198,
    look: { block: "peaks", tones: ["cream", "aqua", "coral"] },
  },
  {
    id: "import",
    name: "Import from a file",
    area: "Sync",
    status: "shipped",
    when: "14 July 2026",
    version: "1.4",
    note: "Bring your old calendar as an .ics file. We show what will change before it does.",
    votes: 231,
    look: { block: "stairs", tones: ["aqua", "cream", "rose"] },
  },
  {
    id: "guests",
    name: "Guest links",
    area: "Sharing",
    status: "shipped",
    when: "1 September 2026",
    version: "1.5",
    note: "One link for people without an account. It stops working on the day you pick.",
    votes: 176,
    look: { block: "star", tones: ["coral", "mustard", "indigo"] },
  },
  {
    id: "night",
    name: "Night colours",
    area: "Views",
    status: "shipped",
    when: "13 October 2026",
    version: "1.6",
    note: "A dark page that keeps your own event colours readable.",
    votes: 302,
    look: { block: "bars", tones: ["cream", "indigo", "coral"] },
  },
  {
    id: "voice",
    name: "Add by voice",
    area: "Phone",
    status: "shipped",
    when: "24 November 2026",
    version: "1.7",
    note: "Say “dentist on Friday at nine”. It is understood on the phone and sent nowhere.",
    votes: 143,
    look: { block: "hour", tones: ["mustard", "indigo", "rose"] },
  },
  {
    id: "find",
    name: "Find a time",
    area: "Sharing",
    status: "sewing",
    when: "January 2027",
    tasks: [9, 22],
    note: "Pick the people, see the hours that suit everybody, send one invitation. Suggestions already work, reminders are next.",
    votes: 268,
    look: { block: "cross", tones: ["rose", "coral", "cream"] },
  },
  {
    id: "repeat",
    name: "Repeat rules",
    area: "Sync",
    status: "sewing",
    when: "February 2027",
    tasks: [5, 16],
    note: "“Every last Thursday, but not in August.” The rules are written, the form for them is not.",
    votes: 154,
    look: { block: "geese", tones: ["mustard", "coral", "indigo"] },
  },
  {
    id: "paper",
    name: "Month on paper",
    area: "Views",
    status: "pinned",
    when: "March 2027",
    note: "A month that prints well on one sheet, with room to write by hand.",
    votes: 121,
    look: { block: "wheel", tones: ["aqua", "indigo", "cream"] },
  },
  {
    id: "travel",
    name: "Travel time",
    area: "Phone",
    status: "pinned",
    when: "April 2027",
    note: "Block the half hour before a meeting across town. You type it, we do not track you.",
    votes: 97,
    look: { block: "peaks", tones: ["coral", "cream", "indigo"] },
  },
  {
    id: "rooms",
    name: "Room booking",
    area: "Sharing",
    status: "pinned",
    when: "May 2027",
    note: "Give a room its own calendar that refuses two meetings at once.",
    votes: 88,
    look: { block: "nest", tones: ["cream", "rose", "indigo"] },
  },
  {
    id: "server",
    name: "Home server",
    area: "Sync",
    status: "pinned",
    when: "June 2027",
    note: "Run Plainday at home from a single program, without a database to look after.",
    votes: 205,
    look: { block: "moons", tones: ["mustard", "aqua", "indigo"] },
  },
  {
    id: "year",
    name: "Year as a strip",
    area: "Views",
    status: "idea",
    note: "Fifty-two weeks in one long row, to see where the holidays are.",
    votes: 64,
    look: { block: "bars", tones: ["aqua", "mustard", "indigo"] },
  },
  {
    id: "birthdays",
    name: "Birthdays",
    area: "Phone",
    status: "idea",
    note: "Read them from your contacts and remind you a week early, while there is time for a card.",
    votes: 109,
    look: { block: "star", tones: ["rose", "indigo", "cream"] },
  },
  {
    id: "undo",
    name: "Undo for everyone",
    area: "Sharing",
    status: "idea",
    note: "Take back a change in a shared calendar, also when somebody else made it.",
    votes: 73,
    look: { block: "stairs", tones: ["coral", "indigo", "mustard"] },
  },
  {
    id: "moon",
    name: "Moon phases",
    area: "Views",
    status: "idea",
    note: "A small moon beside each date. Asked for by gardeners and people with telescopes.",
    votes: 41,
    look: { block: "hour", tones: ["cream", "aqua", "coral"] },
  },
];

export const words: Record<Status, { one: string; key: string }> = {
  shipped: { one: "Shipped", key: "sewn in" },
  sewing: { one: "Sewing now", key: "under the needle" },
  pinned: { one: "Pinned", key: "pinned, next in line" },
  idea: { one: "Idea", key: "still on the table" },
};
