export type SceneName = "fold" | "pierce" | "sew" | "glue" | "cut" | "cover" | "close" | "book";
export type Question = { ask: string; answers: [string, string, string]; right: 0 | 1 | 2 };
export type Lesson = {
  title: string;
  minutes: number;
  scene: SceneName;
  /** Each chapter starts at a part of the lesson. */
  chapters: { at: number; name: string }[];
  check: Question[];
};

const lesson = (
  title: string,
  minutes: number,
  scene: SceneName,
  names: [string, string, string, string],
  check: [string, string, string, string, 0 | 1 | 2][],
): Lesson => ({
  title,
  minutes,
  scene,
  chapters: names.map((name, i) => ({ at: [0, 0.2, 0.5, 0.8][i], name })),
  check: check.map(([ask, a, b, c, right]) => ({ ask, answers: [a, b, c], right })),
});

export const lessons: Lesson[] = [
  lesson(
    "Paper and its grain",
    15,
    "fold",
    ["Tools", "Find the grain", "Bend and tear", "Choose"],
    [
      [
        "Which way should the grain run in a book?",
        "Along the spine",
        "Across the spine",
        "It makes no difference",
        0,
      ],
      ["A sheet bends more easily", "across the grain", "with the grain", "when it is thick", 1],
      ["What does a bone folder do?", "Cuts paper", "Glues paper", "Makes a sharp fold", 2],
    ],
  ),
  lesson(
    "Folding the sections",
    20,
    "fold",
    ["Square up", "First fold", "Second fold", "Nest"],
    [
      ["A sheet folded in half gives", "two leaves", "three leaves", "four leaves", 0],
      ["Folded sheets laid inside each other are", "a spine", "a section", "a board", 1],
      [
        "Why press the sections before sewing?",
        "To dry them",
        "To colour them",
        "To make them flat",
        2,
      ],
    ],
  ),
  lesson(
    "Piercing the holes",
    22,
    "pierce",
    ["A template", "Mark", "Pierce", "Check"],
    [
      ["Where do the holes go?", "In the fold", "Along the edge", "In the corners", 0],
      ["A template keeps the holes", "small", "in line", "round", 1],
      ["Which tool makes the holes?", "A bone folder", "A brush", "An awl", 2],
    ],
  ),
  lesson(
    "Needle, thread and wax",
    18,
    "pierce",
    ["Thread", "Wax", "Needle", "Knot"],
    [
      [
        "Why is the thread waxed?",
        "So it glides and holds",
        "So it shines",
        "So it smells good",
        0,
      ],
      ["Good thread for a book is", "wool", "linen", "wire", 1],
      ["A thread that is too thick", "breaks", "fades", "swells the spine", 2],
    ],
  ),
  lesson(
    "Sewing on tapes",
    14,
    "sew",
    ["First section", "Kettle stitch", "There and back", "Tie off"],
    [
      [
        "The thread passes over the tape",
        "on the outside",
        "inside the fold",
        "only at the ends",
        0,
      ],
      [
        "What does a kettle stitch join?",
        "Two boards",
        "A section to the one below",
        "Cloth to paper",
        1,
      ],
      ["Pull the thread", "straight up", "as hard as you can", "in the direction you sew", 2],
    ],
  ),
  lesson(
    "Kettle stitch, slowly",
    16,
    "sew",
    ["Where it sits", "Under and up", "Left end", "Right end"],
    [
      ["The kettle stitch sits", "near both ends", "in the middle", "on the tapes", 0],
      ["The needle goes", "through the tape", "behind the stitch below", "through the board", 1],
      ["A loose kettle stitch makes the book", "thicker", "shorter", "wobble", 2],
    ],
  ),
  lesson(
    "Gluing the spine",
    19,
    "glue",
    ["Knock up", "Mix the glue", "Brush", "Let it dry"],
    [
      ["Brush the glue", "from the middle outwards", "from the ends inwards", "in circles", 0],
      ["Before gluing, the sections are", "soaked", "knocked level", "cut apart", 1],
      ["The layer of glue should be", "thick", "lumpy", "thin and even", 2],
    ],
  ),
  lesson(
    "Lining with cloth",
    12,
    "glue",
    ["Cut the cloth", "Glue", "Lay it on", "Rub down"],
    [
      ["The cloth lining makes the spine", "stronger", "longer", "whiter", 0],
      [
        "The lining is wider than the spine",
        "by mistake",
        "to hold the boards",
        "to hide the thread",
        1,
      ],
      ["Rub the lining down", "with a wet hand", "with a needle", "with a bone folder", 2],
    ],
  ),
  lesson(
    "Cutting the boards",
    17,
    "cut",
    ["Measure", "Mark", "Cut", "Square"],
    [
      [
        "Boards are a little larger than the pages",
        "to protect them",
        "to save paper",
        "to look older",
        0,
      ],
      ["Cut thick board", "in one cut", "in several light cuts", "with scissors", 1],
      [
        "The grain of the boards runs",
        "across the spine",
        "in any direction",
        "along the spine",
        2,
      ],
    ],
  ),
  lesson(
    "Making the case",
    21,
    "cover",
    ["Lay out", "Glue the cloth", "Corners", "Turn in"],
    [
      ["Corners of the cloth are", "cut at a slant", "left square", "sewn", 0],
      ["The gap beside the spine lets the cover", "breathe", "open", "shine", 1],
      ["Turn in first", "the corners", "the spine", "the long edges", 2],
    ],
  ),
  lesson(
    "Casing in",
    20,
    "close",
    ["Dry run", "Glue", "Close", "Press"],
    [
      ["A dry run is done", "without glue", "without boards", "in the sun", 0],
      [
        "A sheet of waxed paper keeps",
        "the book warm",
        "damp out of the pages",
        "the cover straight",
        1,
      ],
      ["The book stays in the press", "a minute", "an hour", "overnight", 2],
    ],
  ),
  lesson(
    "Your finished book",
    11,
    "book",
    ["Open it gently", "Look closely", "Title", "What next"],
    [
      ["Open a new book", "a few pages at a time", "right in the middle", "upside down", 0],
      ["A small crease on the spine is", "a disaster", "normal", "a sign of old glue", 1],
      ["Keep a book", "in bright sun", "near a heater", "dry and out of the sun", 2],
    ],
  ),
];

/** Four lessons are behind us when the page opens. */
export const DONE = 4;
export const AIM = 60;
export const TODAY = 3;
export const week: { day: string; lessons: number[] }[] = [
  { day: "Mon", lessons: [2] },
  { day: "Tue", lessons: [] },
  { day: "Wed", lessons: [3] },
  { day: "Thu", lessons: [] },
  { day: "Fri", lessons: [] },
  { day: "Sat", lessons: [] },
  { day: "Sun", lessons: [] },
];

export type Note = { id: number; lesson: number; at: number; text: string };
export const firstNotes: Note[] = [
  { id: 2, lesson: 4, at: 118, text: "Tapes stay loose at the top" },
  { id: 1, lesson: 4, at: 301, text: "Come out on the left of the tape, go in on the right" },
];

export const clock = (seconds: number) => {
  const t = Math.floor(seconds);
  return `${Math.floor(t / 60)}:${`${t % 60}`.padStart(2, "0")}`;
};
