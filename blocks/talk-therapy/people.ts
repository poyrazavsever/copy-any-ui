export const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;
export const ways = ["In the room", "By video", "By phone"] as const;
export type Day = (typeof days)[number];
export type Way = (typeof ways)[number];

export type Person = {
  id: string;
  name: string;
  src: string;
  alt: string;
  about: string;
  languages: string;
  days: Day[];
  ways: Way[];
};

/** Invented names. The portraits are generated, they show nobody. */
export const people: Person[] = [
  {
    id: "runa",
    name: "Runa Halvorsen",
    src: "/blocks/talk-therapy/person-1.webp",
    alt: "Portrait of Runa Halvorsen, chin-length hair and a dark jacket",
    about:
      "Works with grief, separation and long tiredness. Asks few questions and waits for the answers.",
    languages: "English, Norwegian",
    days: ["Monday", "Tuesday", "Thursday"],
    ways: ["In the room", "By video", "By phone"],
  },
  {
    id: "gabriel",
    name: "Gabriel Mensah",
    src: "/blocks/talk-therapy/person-2.webp",
    alt: "Portrait of Gabriel Mensah, glasses and a dark jumper",
    about:
      "Works with worry, work and couples. Likes a clear plan and changes it when it does not fit.",
    languages: "English, French, Twi",
    days: ["Tuesday", "Wednesday", "Friday"],
    ways: ["In the room", "By video"],
  },
  {
    id: "nalini",
    name: "Nalini Perera",
    src: "/blocks/talk-therapy/person-4.webp",
    alt: "Portrait of Nalini Perera, hair tied up, a dark roll-neck and jacket",
    about: "Works with young adults, new parents and people between two countries.",
    languages: "English, Tamil, Sinhala",
    days: ["Monday", "Wednesday", "Thursday"],
    ways: ["In the room", "By video", "By phone"],
  },
];

export const topics = [
  {
    word: "Worry",
    text: "We look at what sets it off and what you do to keep it away. It rarely disappears, but it can take up less of the day.",
  },
  {
    word: "Grief",
    text: "There is no timetable and we will not give you one. We can keep you company while it changes shape.",
  },
  {
    word: "Sleep",
    text: "Sometimes it is habit, sometimes something is waiting for the lights to go out. If it could be physical, we will ask you to see a doctor too.",
  },
  {
    word: "Work",
    text: "Too much of it, none of it, or the wrong kind. We cannot fix your job, but we can look at what it is doing to you.",
  },
  {
    word: "A separation",
    text: "You do not have to know yet whether you want to stay or go. We do not take sides, and we do not hurry you.",
  },
  {
    word: "Anger",
    text: "Being angry is not the problem we start with. We start with what happened just before.",
  },
  {
    word: "A new baby",
    text: "It can be lovely and very hard in the same hour. Bring the baby if there is nobody to leave them with.",
  },
  {
    word: "I am not sure",
    text: "That is a common reason to come. The first talk is partly for finding the words.",
  },
];
