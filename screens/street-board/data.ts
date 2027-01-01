import type { ImageSource } from "expo-image";
import {
  CalendarHeart,
  HandHelping,
  type LucideIcon,
  Search,
  TriangleAlert,
} from "lucide-react-native";
import { colors } from "./theme";

export type Kind = "lend" | "lost" | "heads" | "meet";
export const KINDS: { id: Kind; name: string; icon: LucideIcon; color: string; ask: string }[] = [
  {
    id: "lend",
    name: "Lend",
    icon: HandHelping,
    color: colors.grass,
    ask: "What can they borrow?",
  },
  {
    id: "lost",
    name: "Lost",
    icon: Search,
    color: colors.brick,
    ask: "What is missing, and since when?",
  },
  {
    id: "heads",
    name: "Heads up",
    icon: TriangleAlert,
    color: colors.slate,
    ask: "What should they know?",
  },
  {
    id: "meet",
    name: "Meet",
    icon: CalendarHeart,
    color: colors.grass,
    ask: "What, where and when?",
  },
];

/** Shape and colours of a house; `high` is for a width of 100. */
export type HouseLook = {
  number: number;
  roof: "gable" | "flat" | "slope";
  high: number;
  wall: string;
  top: string;
  door: string;
};
export const HOUSES: HouseLook[] = [
  { number: 4, roof: "slope", high: 200, wall: "#F4F1EC", top: colors.slate, door: colors.grass },
  {
    number: 6,
    roof: "gable",
    high: 184,
    wall: colors.brick,
    top: colors.brickDark,
    door: colors.ink,
  },
  { number: 8, roof: "flat", high: 216, wall: colors.stone, top: colors.glass, door: colors.brick },
  { number: 10, roof: "gable", high: 196, wall: "#F4F1EC", top: colors.brick, door: colors.slate },
  {
    number: 12,
    roof: "slope",
    high: 178,
    wall: colors.brick,
    top: colors.slate,
    door: colors.paper,
  },
];

export const STREET = "Alder Street";
export const HOME = 10;

export type Reply = { name: string; house: number; text: string };
export type Note = {
  id: number;
  kind: Kind;
  title: string;
  text?: string;
  name: string;
  house: number;
  when: string;
  seen: boolean;
  picture?: ImageSource;
  replies: Reply[];
};

export const NOTES: Note[] = [
  {
    id: 4,
    kind: "lost",
    title: "Have you seen Biscuit?",
    text: "Tabby cat, green eyes, no collar. He slipped out on Monday evening and may be in a shed.",
    name: "Hanna",
    house: 12,
    when: "2 hours ago",
    seen: false,
    picture: require("./pictures/tabby.webp"),
    replies: [
      { name: "Omar", house: 4, text: "I saw a tabby behind our bins at noon." },
      { name: "Tess", house: 8, text: "Our shed is open, come and look." },
    ],
  },
  {
    id: 3,
    kind: "lend",
    title: "Ladder to lend",
    text: "Four metres, light enough for one. It hangs in the hallway, just ring.",
    name: "Tess",
    house: 8,
    when: "This morning",
    seen: false,
    replies: [{ name: "Hanna", house: 12, text: "Could I have it on Saturday?" }],
  },
  {
    id: 2,
    kind: "heads",
    title: "Road closed on Thursday",
    text: "New water pipes, from 8:00 to 14:00. Cars have to be out before that.",
    name: "Omar",
    house: 4,
    when: "Yesterday",
    seen: false,
    replies: [],
  },
  {
    id: 1,
    kind: "meet",
    title: "Coffee on the green",
    text: "Sunday at 10:00, by the big bench. Bring a cup.",
    name: "Ruben",
    house: 6,
    when: "Yesterday",
    seen: true,
    replies: [{ name: "Omar", house: 4, text: "I will bake something." }],
  },
];

export type Reach = 0 | 1 | 2;
export const REACHES = [
  { name: "Next door", homes: 2 },
  { name: "My street", homes: 48 },
  { name: "All around", homes: 210 },
];

export type Draft = { kind: Kind; text: string; reach: Reach };
export const DRAFT: Draft = {
  kind: "lend",
  text: "Drill and all the bits, free this weekend",
  reach: 1,
};

export const kindOf = (id: Kind) => KINDS.find((kind) => kind.id === id) ?? KINDS[0];
export const count = (many: number, one: string) => `${many} ${many === 1 ? one : `${one}s`}`;
