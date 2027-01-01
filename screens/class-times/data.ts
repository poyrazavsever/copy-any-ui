export type SubjectId =
  | "maths"
  | "english"
  | "french"
  | "history"
  | "geography"
  | "chemistry"
  | "art"
  | "music"
  | "sport";

export type Subject = { name: string; short: string; room: string; bring: string };

export const SUBJECTS: Record<SubjectId, Subject> = {
  maths: { name: "Maths", short: "Maths", room: "Room 14", bring: "calculator" },
  english: { name: "English", short: "English", room: "Room 9", bring: "your novel" },
  french: { name: "French", short: "French", room: "Room 11", bring: "the red book" },
  history: { name: "History", short: "History", room: "Room 6", bring: "your folder" },
  geography: { name: "Geography", short: "Geog", room: "Room 7", bring: "atlas" },
  chemistry: {
    name: "Chemistry",
    short: "Chem",
    room: "Lab 2",
    bring: "lab coat and goggles",
  },
  art: { name: "Art", short: "Art", room: "Studio", bring: "an old shirt" },
  music: { name: "Music", short: "Music", room: "Hall", bring: "your instrument" },
  sport: { name: "Sport", short: "Sport", room: "Gym", bring: "trainers" },
};
export const SUBJECT_IDS = Object.keys(SUBJECTS) as SubjectId[];

/** When the six lessons of a day begin and end, in minutes after midnight. */
const BELLS: [number, number][] = [
  [510, 560],
  [560, 610],
  [630, 680],
  [680, 730],
  [780, 830],
  [830, 880],
];
export const OPENS = 510;
export const CLOSES = 880;
export const PAUSES = [
  { name: "Break", from: 610, to: 630 },
  { name: "Lunch", from: 730, to: 780 },
];

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

/** The same subject twice in a row is one long lesson. */
const PLAN: SubjectId[][] = [
  ["maths", "english", "french", "history", "sport", "sport"],
  ["history", "maths", "chemistry", "chemistry", "english", "french"],
  ["english", "geography", "maths", "french", "art", "art"],
  ["chemistry", "english", "maths", "geography", "history", "music"],
  ["maths", "french", "geography", "english", "history"],
];

export type Lesson = { subject: SubjectId; from: number; to: number };

export const WEEK: Lesson[][] = PLAN.map((day) => {
  const lessons: Lesson[] = [];
  day.forEach((subject, index) => {
    const [from, to] = BELLS[index] ?? [0, 0];
    const last = lessons[lessons.length - 1];
    if (last?.subject === subject) last.to = to;
    else lessons.push({ subject, from, to });
  });
  return lessons;
});

/** The moment this sample shows: Tuesday, 10:52. */
export const TODAY = 1;
export const NOW = 652;

export type Work = {
  id: number;
  subject: SubjectId;
  /** Days from today until it is due. */
  due: number;
  text: string;
  done: boolean;
};

export const WORK: Work[] = [
  { id: 1, subject: "english", due: 1, text: "Read chapter 6", done: false },
  { id: 2, subject: "geography", due: 1, text: "Colour in the river map", done: true },
  { id: 3, subject: "chemistry", due: 2, text: "Write up the salt test", done: false },
  { id: 4, subject: "maths", due: 3, text: "Page 48, questions 1 to 6", done: false },
];

export const clock = (at: number) => `${Math.floor(at / 60)}:${String(at % 60).padStart(2, "0")}`;

/** School days in the next seven days on which you have this subject. */
export function nextTimes(subject: SubjectId) {
  return [1, 2, 3, 4, 5, 6, 7].filter((due) =>
    WEEK[(TODAY + due) % 7]?.some((lesson) => lesson.subject === subject),
  );
}

export function dueName(due: number) {
  if (due === 1) return "Tomorrow";
  const day = DAYS[(TODAY + due) % 7] ?? "";
  return TODAY + due > 6 ? `Next ${day}` : day;
}
