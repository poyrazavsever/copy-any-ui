import { BOAT } from "./story-boat";
import { HILL } from "./story-hill";
import { SNOW } from "./story-snow";

export type Place = "hill" | "boat" | "snow";

export type Story = {
  id: Place;
  title: string;
  /** Read aloud without hurry: about 90 words a minute, and two seconds to turn a page. */
  minutes: number;
  pages: string[];
};

export const STORIES: Story[] = [
  { id: "hill", title: "The Lamp on the Hill", minutes: 5, pages: HILL },
  { id: "boat", title: "A Boat Called Later", minutes: 8, pages: BOAT },
  { id: "snow", title: "The Bear Who Counted Snow", minutes: 12, pages: SNOW },
];

/** Where the sample opens the book: the fourth page of the first story. */
export const START_PAGE = 3;
