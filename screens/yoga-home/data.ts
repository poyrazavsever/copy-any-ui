export type Pose = { name: string; seconds: number };

export type YogaClass = {
  id: string;
  name: string;
  minutes: number;
  photo: number;
  /** Which side of the photo to keep on a narrow page. */
  side?: "left" | "right";
  needs: string[];
  /** Together exactly as long as `minutes`. */
  poses: Pose[];
};

// Sample data: replace all of it with your own. The first class is the one of today.
export const CLASSES: YogaClass[] = [
  {
    id: "blocks",
    name: "Two blocks, slowly",
    minutes: 20,
    photo: require("./pictures/blocks.webp"),
    needs: ["Mat", "Two blocks", "Something warm for the end"],
    poses: [
      { name: "Hero seat", seconds: 180 },
      { name: "Cat and cow", seconds: 120 },
      { name: "Triangle", seconds: 240 },
      { name: "Low lunge", seconds: 120 },
      { name: "Bridge on a block", seconds: 240 },
      { name: "Lying twist", seconds: 300 },
    ],
  },
  {
    id: "breakfast",
    name: "Before breakfast",
    minutes: 10,
    photo: require("./pictures/linen.webp"),
    needs: ["Mat", "Loose clothes"],
    poses: [
      { name: "Mountain", seconds: 60 },
      { name: "Forward fold", seconds: 120 },
      { name: "Downward dog", seconds: 120 },
      { name: "Low lunge", seconds: 120 },
      { name: "Child’s pose", seconds: 180 },
    ],
  },
  {
    id: "window",
    name: "By the window",
    minutes: 20,
    photo: require("./pictures/room.webp"),
    side: "left",
    needs: ["Mat", "Round cushion"],
    poses: [
      { name: "Easy seat", seconds: 180 },
      { name: "Side bend", seconds: 120 },
      { name: "Thread the needle", seconds: 180 },
      { name: "Pigeon", seconds: 240 },
      { name: "Seated fold", seconds: 180 },
      { name: "Rest", seconds: 300 },
    ],
  },
  {
    id: "sunday",
    name: "Long Sunday floor",
    minutes: 40,
    photo: require("./pictures/room.webp"),
    side: "right",
    needs: ["Mat", "Blanket", "A free wall"],
    poses: [
      { name: "Child’s pose", seconds: 240 },
      { name: "Cat and cow", seconds: 180 },
      { name: "Low lunge", seconds: 360 },
      { name: "Pigeon", seconds: 480 },
      { name: "Seated fold", seconds: 300 },
      { name: "Lying twist", seconds: 360 },
      { name: "Legs up the wall", seconds: 480 },
    ],
  },
];

/** Where the practice page starts when it is opened on its own. */
export const SAMPLE = { pose: 2, left: 168 };

/** One breath: seconds in, then seconds out. */
export const IN = 4;
export const OUT = 6;

/** 168 becomes "2:48". */
export function clock(seconds: number) {
  const rest = seconds % 60;
  return `${Math.floor(seconds / 60)}:${rest < 10 ? "0" : ""}${rest}`;
}
