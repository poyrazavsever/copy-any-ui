import type { HostId } from "./hosts";

export type Show = {
  id: HostId;
  title: string;
  line: string;
  host: string;
  /** Length and where the listener left off, in seconds. */
  length: number;
  at: number;
};

export const shows: Show[] = [
  {
    id: "goose",
    title: "Who Ate the Bread?",
    line: "Small crimes, solved slowly.",
    host: "Inspector Gander",
    length: 2468,
    at: 0,
  },
  {
    id: "hound",
    title: "Slow News",
    line: "Last week, once it has calmed down.",
    host: "Walter Bassett",
    length: 2105,
    at: 692,
  },
  {
    id: "cat",
    title: "Knocked It Off",
    line: "One cat, reviewing design.",
    host: "Miss Olive",
    length: 1447,
    at: 0,
  },
  {
    id: "frog",
    title: "Pond Life",
    line: "Gossip from still water.",
    host: "Big Gordon",
    length: 3132,
    at: 0,
  },
];
