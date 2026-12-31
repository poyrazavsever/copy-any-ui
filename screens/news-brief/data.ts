import type { ImageSource } from "expo-image";

export type Story = {
  id: string;
  title: string;
  /** One sentence under the title. */
  intro: string;
  minutes: number;
  picture?: { source: ImageSource; ratio: number; about: string };
  text: string[];
};

/** Everything below is sample news: replace it with what your server sends. */
export const EDITION = { day: "Thursday 14 May", next: "The next one comes on Friday at six." };

const TODAY: Story[] = [
  {
    id: "harbour",
    title: "The red boathouses open again on Saturday",
    intro: "After two winters behind fences, the old row by the water gets its doors back.",
    minutes: 3,
    picture: {
      source: require("./pictures/harbour.webp"),
      ratio: 1.12,
      about: "Red boathouses along the water, with pine trees behind them",
    },
    text: [
      "The fences came down on Tuesday evening. By Wednesday morning there were already three people on the jetty with a thermos, looking at the water as if it had been away.",
      "The boathouses closed two years ago, when the storm in November lifted half of the roofs. The town first wanted to pull them down. A petition with 1,900 names changed that.",
      "Since then a small crew has worked its way along the row. They kept every plank that was still sound and marked each new one with a pencil date on the back, so the next crew knows what is old and what is only painted old.",
      "Four of the houses go back to the families who kept boats there. The other three can be rented by the day, with two rowing boats and a stove. A day costs the same as a family ticket to the pool.",
      "On Saturday the doors open at ten. There is soup, and the rowing club takes people out in turns until the soup is gone.",
      "Whoever wants to rent can put their name on the list at the first house. The list is on paper. The harbour office says it prefers it that way.",
    ],
  },
  {
    id: "bus",
    title: "Bus 14 will stop at the school again",
    intro: "The old stop comes back after the summer, five minutes before the first bell.",
    minutes: 1,
    text: [
      "From the first school day in August, bus 14 turns into Mill Lane again. The stop was dropped last year to save four minutes on the route.",
      "Parents counted the children who walked the last stretch along the main road. On an average morning there were sixty-two.",
      "The bus now leaves the station at 7:31 instead of 7:35. Everything after the school keeps its old time.",
    ],
  },
  {
    id: "fog",
    title: "Fog until noon, then a clear evening",
    intro: "Slow roads in the morning. By six you can sit outside.",
    minutes: 1,
    picture: {
      source: require("./pictures/fog.webp"),
      ratio: 1.5,
      about: "Fog between dark fir trees",
    },
    text: [
      "The fog sits in the valley and will not be in a hurry. Between six and ten you may see less than a hundred metres on the upper road.",
      "Around noon the wind turns west and clears it within the hour. The afternoon reaches 17 degrees.",
      "The evening stays dry and bright. Friday starts the same way, only thinner.",
    ],
  },
  {
    id: "library",
    title: "The library stays open until ten",
    intro: "A trial for three months, started by students with nowhere quiet to sit.",
    minutes: 2,
    text: [
      "From Monday the main library closes at ten in the evening instead of six. The late hours run from Monday to Thursday, until the middle of August.",
      "The idea came from a school class. They had written down where they study after six: kitchens, stairwells, one laundry.",
      "After six there are no loans at the desk, but the machines by the door take books back and give new ones out. The reading room on the second floor stays silent. The ground floor does not have to.",
      "If more than eighty people come on an average evening, the hours stay.",
    ],
  },
  {
    id: "poppies",
    title: "Why the poppies came two weeks early",
    intro: "A dry April, a warm week, and a field nobody ploughed.",
    minutes: 3,
    picture: {
      source: require("./pictures/poppies.webp"),
      ratio: 1,
      about: "A field of red poppies under a blue sky",
    },
    text: [
      "The field behind the water tower usually turns red in the first days of June. This year it was ready on the twelfth of May.",
      "Poppy seeds can wait in the ground for decades. They need light to start, and light reaches them when the soil is turned or when nothing else grows over them.",
      "This spring both happened. The field was turned in autumn and then left alone, and a dry April kept the grass short.",
      "The flowers last a few days each, the field about three weeks. The best light is in the evening, from the path on the west side. Please stay on it: the seeds for next year are under your feet.",
    ],
  },
];

const EARLIER: Story[] = [
  {
    id: "moor",
    title: "A week in the only house on the moor",
    intro: "No signal, one stove, and a visitors’ book that goes back to 1961.",
    minutes: 3,
    picture: {
      source: require("./pictures/moor.webp"),
      ratio: 1.3,
      about: "A small red house alone on a green hill",
    },
    text: [
      "You get the key from the shop in the last village, together with a box of matches. After that it is two hours on foot.",
      "The house has one room, four beds and a stove. Water comes from the stream behind it. In the evening the cotton grass outside turns the colour of the light.",
      "Every guest writes in the book. Most write about the weather. Somebody in 1974 only wrote: stayed longer than planned.",
      "The house can be booked by the night from May to September. You leave it with chopped wood for the next person.",
    ],
  },
  {
    id: "lake",
    title: "How cold is the lake in May?",
    intro: "Colder than it looks. We asked the people who swim in it every morning.",
    minutes: 2,
    picture: {
      source: require("./pictures/lake.webp"),
      ratio: 1.57,
      about: "A turquoise lake below grey mountains",
    },
    text: [
      "Nine degrees at the shore, seven in the middle. The colour promises more than the water keeps.",
      "The morning swimmers go in slowly and stay for as many minutes as the water has degrees. Never alone, and always with a warm hat waiting on the stones.",
      "The first comfortable day, they say, is usually the last one in June.",
    ],
  },
];

export const STORIES: Story[] = [...TODAY, ...EARLIER];
export const TODAY_IDS = TODAY.map((story) => story.id);
/** Already in the app when it opens. */
export const SAVED = ["moor", "poppies", "lake"];
export const READ = ["bus"];

export const minutesOf = (ids: string[]) =>
  STORIES.reduce((sum, story) => (ids.includes(story.id) ? sum + story.minutes : sum), 0);
export const minutes = (count: number) => (count === 1 ? "1 minute" : `${count} minutes`);
