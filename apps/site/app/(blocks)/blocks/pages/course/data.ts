export type Game = "circle" | "stroke" | "kern" | "mix" | "crop" | "lino";

export type Course = {
  id: string;
  title: string;
  subject: "Drawing" | "Letters" | "Photo" | "Print";
  photo: string;
  teacher: string;
  lessons: number;
  hours: number;
  price: number;
  game: Game;
  task: string;
  covers: string;
};

/*
 * Photos, all Unsplash: hero photo-1605007623898-004a09c1142a, drawing photo-1785142876895-6485ed682f61,
 * letters photo-1515795552677-45e64de6dbca, cameras photo-1618634304352-d22a42f7265b,
 * crop photo-1633099158471-c8979101cffa, colour photo-1582812495630-f4ff7a8ad55c,
 * lino photo-1587925420649-89760ff7baab, brush photo-1688846413539-ad1e4a67f392,
 * pad photo-1776762249715-525ae7025e0a.
 */
export const courses: Course[] = [
  {
    id: "jars",
    title: "Drawing jars, badly then well",
    subject: "Drawing",
    photo: "drawing",
    teacher: "Tilda Brandt",
    lessons: 6,
    hours: 4,
    price: 24,
    game: "circle",
    task: "Draw one circle without lifting. From the shoulder, not the wrist.",
    covers: "Ellipses, edges, glass, and why your jars lean to the left.",
  },
  {
    id: "spacing",
    title: "Spacing letters by eye",
    subject: "Letters",
    photo: "letters",
    teacher: "Osman Reyl",
    lessons: 5,
    hours: 3,
    price: 22,
    game: "kern",
    task: "Slide the last three letters until the gaps feel even. Arrow keys work too.",
    covers: "Signs, book covers, and one very difficult bakery window.",
  },
  {
    id: "camera",
    title: "One camera, one window",
    subject: "Photo",
    photo: "cameras",
    teacher: "June Okafor",
    lessons: 6,
    hours: 5,
    price: 28,
    game: "crop",
    task: "Move the frame until the camera sits off centre and has room to look.",
    covers: "Daylight, distance and framing. A phone is camera enough.",
  },
  {
    id: "colour",
    title: "Mixing colour from three tubes",
    subject: "Drawing",
    photo: "colour",
    teacher: "Tilda Brandt",
    lessons: 6,
    hours: 4,
    price: 24,
    game: "mix",
    task: "Match the blot on the left with yellow, red and blue.",
    covers: "Greens that look like leaves, shadows that are not grey.",
  },
  {
    id: "lino",
    title: "First lino print",
    subject: "Print",
    photo: "lino",
    teacher: "Per Lindqvist",
    lessons: 7,
    hours: 6,
    price: 32,
    game: "lino",
    task: "Cut the block. What you carve away stays white. Then pull a print.",
    covers: "Cutting, inking, and printing with the back of a spoon.",
  },
  {
    id: "brush",
    title: "Brush lettering for menus",
    subject: "Letters",
    photo: "brush",
    teacher: "Osman Reyl",
    lessons: 5,
    hours: 3,
    price: 22,
    game: "stroke",
    task: "Pull one straight stroke down the guide. Slowly, breathing out.",
    covers: "Seven strokes that build every letter, and how to fix a drip.",
  },
];

export const subjects = ["All", "Drawing", "Letters", "Photo", "Print"] as const;
export const euro = (n: number) => `€${n}`;
