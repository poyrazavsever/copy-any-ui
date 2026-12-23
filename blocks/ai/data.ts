export const asks: { q: string; hit: RegExp; a: string }[] = [
  {
    q: "What did I forget?",
    hit: /forg|remember|miss/i,
    a: "A card for Nora. The shop on Hill Street shuts at 17:30, and you walk past it at 17:10.",
  },
  {
    q: "Can I be home by six?",
    hit: /home|six|late|train/i,
    a: "Yes, if the four o’clock call ends on time. The 17:24 train has you at your door at 17:58.",
  },
  {
    q: "Move the dentist",
    hit: /dentist|move|resched/i,
    a: "Done. Tuesday at 8:15 instead, so Thursday morning stays free for the report.",
  },
];
export const otherwise =
  "Noted. I put it at 13:15 on Thursday, right after lunch, when you have forty quiet minutes.";

export type Note = {
  id: string;
  raw: string;
  time: string;
  title: string;
  /** where it lies in the pile: percent across, pixels down, degrees */
  pile: [number, number, number];
  /** the same on a phone */
  small: [number, number, number];
  hour: number;
  lane: number;
};

export const notes: Note[] = [
  {
    id: "run",
    raw: "run?? only if dry",
    time: "7:00",
    title: "Run, dry until nine",
    pile: [9, 196, -7],
    small: [2, 60, -6],
    hour: 7,
    lane: 0,
  },
  {
    id: "report",
    raw: "REPORT. thurs. really",
    time: "9:00",
    title: "Finish the report",
    pile: [31, 64, 5],
    small: [38, 10, 5],
    hour: 9,
    lane: 1,
  },
  {
    id: "jonas",
    raw: "call Jonas back (he called twice)",
    time: "11:30",
    title: "Ring Jonas",
    pile: [53, 226, -4],
    small: [12, 176, 4],
    hour: 11.5,
    lane: 0,
  },
  {
    id: "call",
    raw: "4pm thing, need numbers from Ada!",
    time: "16:00",
    title: "Budget call, numbers attached",
    pile: [68, 52, 8],
    small: [40, 250, -7],
    hour: 16,
    lane: 1,
  },
  {
    id: "card",
    raw: "stamps, milk, card for N.",
    time: "17:10",
    title: "Hill Street: card, stamps, milk",
    pile: [20, 300, 9],
    small: [4, 330, 7],
    hour: 17.17,
    lane: 2,
  },
  {
    id: "home",
    raw: "home before 6 for once",
    time: "17:24",
    title: "Train home",
    pile: [74, 292, -10],
    small: [36, 412, -4],
    hour: 17.4,
    lane: 0,
  },
];

export const spare: Pick<Note, "time" | "pile" | "small" | "hour" | "lane">[] = [
  { time: "13:15", pile: [42, 316, 4], small: [20, 118, 3], hour: 13.25, lane: 2 },
  { time: "14:30", pile: [4, 60, 6], small: [30, 480, 5], hour: 14.5, lane: 0 },
];

export const abilities = [
  {
    title: "Knows your week",
    text: "It learns that you write best before ten, that Mondays run over, and that you never answer mail after eight.",
  },
  {
    title: "Sounds like you",
    text: "Replies come out in your words and at your length. Nothing leaves your outbox until you have read it.",
  },
  {
    title: "Stays quiet",
    text: "One summary in the morning, one before you leave work. The rest of the time it waits to be asked.",
  },
];
