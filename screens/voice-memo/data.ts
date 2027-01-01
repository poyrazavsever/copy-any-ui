/** A sentence and the second it starts at. */
export type Sentence = { at: number; words: string };
export type Note = {
  id: string;
  title: string;
  when: string;
  /** In seconds. */
  length: number;
  sentences: Sentence[];
  /** Marked moments, in seconds. */
  marks: number[];
  /** Where nothing is said: from, to. Even seconds, as one bar of the strip stands for two. */
  silences: [from: number, to: number][];
};

export const NOTES: Note[] = [
  {
    id: "shed",
    title: "Shed roof",
    when: "Today, 8:15",
    length: 64,
    marks: [26, 52],
    silences: [
      [18, 26],
      [44, 52],
    ],
    sentences: [
      { at: 0, words: "The shed roof is worse than I thought." },
      {
        at: 4,
        words: "Two boards at the back are soft, and the felt lifts when the wind is up.",
      },
      { at: 11, words: "The rest is dry, so we can keep the frame." },
      { at: 26, words: "Ask Tomas if he still has the long ladder." },
      { at: 31, words: "If he brings it on Saturday, we can do the back in one morning." },
      { at: 38, words: "I would start at eight, before it gets hot." },
      { at: 52, words: "Buy six boards, two metres each, and one roll of felt." },
      { at: 58, words: "And gloves, the old ones have a hole." },
    ],
  },
  {
    id: "boat",
    title: "Name for the boat",
    when: "Yesterday, 21:40",
    length: 18,
    marks: [3],
    silences: [[10, 14]],
    sentences: [
      { at: 0, words: "Not another bird name." },
      { at: 3, words: "What about Second Tuesday, because that is when we bought her?" },
      { at: 14, words: "Say it out loud on the water first." },
    ],
  },
  {
    id: "school",
    title: "Call with the school",
    when: "Tuesday, 12:05",
    length: 42,
    marks: [6],
    silences: [[20, 26]],
    sentences: [
      { at: 0, words: "The trip is on the ninth, not the eighth." },
      { at: 6, words: "They need the form by Friday, signed by both of us." },
      { at: 13, words: "Lunch is packed at home, no glass bottles." },
      { at: 26, words: "The bus leaves at half past seven from the back gate." },
      { at: 34, words: "Ask about the swimming lessons again in June." },
    ],
  },
  {
    id: "soup",
    title: "Soup, as Grandma says it",
    when: "Monday, 18:20",
    length: 50,
    marks: [34],
    silences: [[16, 22]],
    sentences: [
      { at: 0, words: "Start with two onions, cut small, and let them go slowly." },
      { at: 9, words: "No colour, only soft." },
      { at: 22, words: "Then the barley, one cup, and stir until it smells of nuts." },
      { at: 30, words: "Water to cover it, and a bay leaf." },
      { at: 34, words: "Forty minutes, then the lemon, never before." },
      { at: 44, words: "Salt at the very end." },
    ],
  },
  {
    id: "parked",
    title: "Where I parked",
    when: "Sunday, 10:02",
    length: 8,
    marks: [],
    silences: [],
    sentences: [{ at: 0, words: "Level two, next to the green pillar, row F." }],
  },
  {
    id: "toast",
    title: "Toast for Edda",
    when: "Saturday, 23:10",
    length: 36,
    marks: [22],
    silences: [[16, 22]],
    sentences: [
      { at: 0, words: "I have known Edda since she fixed my bike with a hair clip." },
      { at: 9, words: "She never told me it was her last one." },
      { at: 22, words: "So lift your glasses to someone who always has the right tool." },
    ],
  },
  {
    id: "train",
    title: "Idea on the train",
    when: "Friday, 17:31",
    length: 24,
    marks: [],
    silences: [[12, 18]],
    sentences: [
      { at: 0, words: "A map that only shows where you can sit down." },
      { at: 6, words: "Benches, steps, low walls, a quiet church." },
      { at: 18, words: "My father would have used it every day." },
    ],
  },
];

/** What the sample recorder hears. */
const SPOKEN: Sentence[] = [
  { at: 0, words: "Things to do before the guests come on Thursday." },
  { at: 5, words: "Clear the table in the hall, and find the second key." },
  { at: 11, words: "The bed upstairs needs the warm blanket." },
  { at: 16, words: "Somebody should ask if they eat fish." },
  { at: 21, words: "Buy bread on the way home, the dark one." },
  { at: 26, words: "And put the good lamp back in the window." },
];
const SPOKEN_END = 31;
export const NEW_NOTE = { title: "Before Thursday", when: "Today, 9:41" };

/** The recorder takes this many levels a second. */
export const RATE = 10;

/**
 * The place for the microphone: how loud it is now, from 0 to 1. This sample hears the sentences
 * above; give back the metering of your recorder instead and the wave draws what is really said.
 */
export function readLevel(index: number) {
  const second = index / RATE;
  const line = SPOKEN.findLast((one) => one.at <= second);
  const said = line ? second < line.at + line.words.length / 14 : false;
  if (!said || second > SPOKEN_END) return 0.04 + 0.03 * Math.abs(Math.sin(index * 1.7));
  const word = Math.abs(Math.sin(index * 0.61));
  const breath = Math.abs(Math.sin(index * 0.17 + 1));
  return Math.min(
    1,
    0.16 + 0.62 * word * (0.45 + breath * 0.55) + 0.2 * Math.abs(Math.sin(index * 2.3)),
  );
}

/** The place for speech to text: what has been understood after so many seconds, word by word. */
export function understood(seconds: number): Sentence[] {
  return SPOKEN.filter((one) => one.at < seconds).map((one) => {
    const words = one.words.split(" ");
    const heard = Math.ceil((seconds - one.at) * 3);
    return { at: one.at, words: words.slice(0, heard).join(" ") };
  });
}

/** How loud a finished note is, one value for every two seconds. */
export function noteLevels(note: Note) {
  return Array.from({ length: Math.ceil(note.length / 2) }, (_, index) => {
    const quiet = note.silences.some(([from, to]) => index * 2 >= from && index * 2 < to);
    const seed = index * 1.9 + note.length;
    return {
      quiet,
      level: quiet ? 0.07 : 0.34 + 0.66 * Math.abs(Math.sin(seed) * Math.cos(seed * 0.37)),
    };
  });
}

/** Seconds of talk before a moment, with the silence left out. */
export const talkBefore = ({ silences }: Note, at: number) =>
  silences.reduce((sum, [from, to]) => sum - Math.max(0, Math.min(at, to) - from), at);

/** The moment in the note after so many seconds of talk. */
export const momentAfter = ({ silences }: Note, talk: number) =>
  silences.reduce((at, [from, to]) => (at >= from ? at + to - from : at), talk);

export const clock = (seconds: number) => {
  const whole = Math.floor(seconds + 0.001);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};
