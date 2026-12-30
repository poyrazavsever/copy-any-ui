import {
  Footprints,
  GlassWater,
  type LucideIcon,
  NotebookPen,
  PersonStanding,
} from "lucide-react-native";

export const PET = "Bodo";

export type Task = {
  id: string;
  name: string;
  about: string;
  /** Short name on the week page. */
  short: string;
  /** Times done from Monday to yesterday. */
  before: number;
  Icon: LucideIcon;
};

export const TASKS: Task[] = [
  {
    id: "water",
    name: "Drink a glass of water",
    about: "Before the first coffee",
    short: "Water",
    before: 3,
    Icon: GlassWater,
  },
  {
    id: "outside",
    name: "Step outside",
    about: "Ten minutes is enough",
    short: "Outside",
    before: 3,
    Icon: Footprints,
  },
  {
    id: "stretch",
    name: "Stretch your back",
    about: "Reach up, then down",
    short: "Stretch",
    before: 2,
    Icon: PersonStanding,
  },
  {
    id: "line",
    name: "Write one line",
    about: "Something you noticed",
    short: "One line",
    before: 1,
    Icon: NotebookPen,
  },
];

/** Ticked when the app opens. */
export const DONE = ["water"];

/** How the mole feels with nothing done, one thing done, and so on up to all four. */
export const MOODS = ["still asleep", "waking up", "curious", "cheerful", "over the moon"];

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
/** Things done on the days before today. Together they equal the `before` numbers above. */
export const PAST = [2, 4, 3];
export const TODAY = PAST.length;
