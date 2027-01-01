export type Mood = "quiet" | "tense" | "funny";

export type Film = {
  id: string;
  /** One entry for each line of the title on the big picture. */
  title: string[];
  minutes: number;
  /** Where you stopped last time, in minutes. */
  at?: number;
  mood: Mood;
  year: number;
  story: string;
  spoken: string;
  subtitles: string;
  /** A photo, or the name of a drawing in scenes.tsx. */
  photo?: { src: string; focus?: string; side?: boolean };
  scene?: SceneName;
  /** The lettering: width and weight of the typeface, size against the others. */
  type: { width: number; weight: number; size: number; caps?: boolean; space?: string };
};

export type SceneName =
  "moon" | "stairs" | "windows" | "lemons" | "road" | "boats" | "curtain" | "ridge";

export const MOODS: { id: Mood; name: string }[] = [
  { id: "quiet", name: "Quiet" },
  { id: "tense", name: "Tense" },
  { id: "funny", name: "Funny" },
];

export const FILMS: Film[] = [
  {
    id: "salt-choir",
    title: ["The Salt", "Choir"],
    minutes: 96,
    at: 41,
    mood: "quiet",
    year: 2024,
    story:
      "Eleven people sing on a cliff every Sunday until the wind drops. This year it does not drop, and nobody wants to be the first to go home.",
    spoken: "Irish, English",
    subtitles: "English, German, Turkish",
    photo: { src: "/blocks/watch-tonight/cliffs.webp", focus: "50% 40%" },
    type: { width: 78, weight: 800, size: 1.05, caps: true },
  },
  {
    id: "keeper",
    title: ["Keeper of", "Nobody"],
    minutes: 88,
    mood: "quiet",
    year: 2021,
    story:
      "The lamp has worked by itself for thirty years. The keeper still climbs up each evening to watch it come on.",
    spoken: "Portuguese",
    subtitles: "English, French",
    photo: { src: "/blocks/watch-tonight/light.webp", focus: "50% 55%" },
    type: { width: 120, weight: 300, size: 0.72 },
  },
  {
    id: "glass",
    title: ["Ground", "Like Glass"],
    minutes: 72,
    mood: "quiet",
    year: 2023,
    story:
      "A road crew measures a salt plain that is never the same size twice. Almost no talking, and very good boots.",
    spoken: "Spanish",
    subtitles: "English, Spanish, Dutch",
    photo: { src: "/blocks/watch-tonight/salt.webp", focus: "50% 60%" },
    type: { width: 150, weight: 800, size: 0.6, caps: true },
  },
  {
    id: "low-tide",
    title: ["Low Tide", "Radio"],
    minutes: 76,
    mood: "quiet",
    year: 2019,
    story:
      "A station with a range of four miles plays one request a night. Tonight the caller asks for a song that has not been written.",
    spoken: "English",
    subtitles: "English, Polish",
    scene: "moon",
    type: { width: 90, weight: 200, size: 0.9 },
  },
  {
    id: "number-six",
    title: ["The Light at", "Number Six"],
    minutes: 45,
    mood: "quiet",
    year: 2025,
    story: "One window stays lit all winter. The whole courtyard has a theory. All are wrong.",
    spoken: "Czech",
    subtitles: "English, German",
    scene: "windows",
    type: { width: 70, weight: 400, size: 0.98 },
  },
  {
    id: "nine-wells",
    title: ["Nine Wells", "South"],
    minutes: 128,
    mood: "tense",
    year: 2022,
    story:
      "Two sisters drive water across a valley with a map their father drew. The seventh well is not where he put it.",
    spoken: "Arabic, French",
    subtitles: "English, French, Turkish",
    photo: { src: "/blocks/watch-tonight/red.webp", focus: "50% 70%" },
    type: { width: 84, weight: 900, size: 1.1, caps: true },
  },
  {
    id: "walks-ahead",
    title: ["Whoever", "Walks Ahead"],
    minutes: 104,
    at: 18,
    mood: "tense",
    year: 2020,
    story:
      "Six walkers go into the forest and seven footprints come out. Nobody can say who was in front.",
    spoken: "Norwegian",
    subtitles: "English, Swedish",
    photo: { src: "/blocks/watch-tonight/fog.webp", focus: "50% 50%" },
    type: { width: 75, weight: 100, size: 1.05, caps: true, space: ".04em" },
  },
  {
    id: "please-sit",
    title: ["Please", "Sit"],
    minutes: 67,
    mood: "tense",
    year: 2024,
    story: "An empty room, one chair and a voice that is always polite. It asks nine questions.",
    spoken: "Danish, English",
    subtitles: "English, Danish",
    photo: { src: "/blocks/watch-tonight/chair.webp", focus: "50% 45%", side: true },
    type: { width: 150, weight: 200, size: 1 },
  },
  {
    id: "eleven-floors",
    title: ["Eleven", "Floors Down"],
    minutes: 93,
    mood: "tense",
    year: 2018,
    story:
      "The lift has stopped and the stairs are longer than they were this morning. Told in one unbroken walk.",
    spoken: "Korean",
    subtitles: "English, Spanish",
    scene: "stairs",
    type: { width: 76, weight: 700, size: 1.08 },
  },
  {
    id: "above-wires",
    title: ["Above", "the Wires"],
    minutes: 165,
    mood: "tense",
    year: 2023,
    story:
      "The last cable car of the day stops between two pillars. Forty people, one night, and a very slow rescue.",
    spoken: "German, Italian",
    subtitles: "English, French, Italian",
    scene: "ridge",
    type: { width: 130, weight: 900, size: 0.78, caps: true },
  },
  {
    id: "wrong-side",
    title: ["The Wrong", "Side Up"],
    minutes: 81,
    mood: "funny",
    year: 2025,
    story:
      "A man inherits four thousand records and no player. Every neighbour has a part of one, and a condition.",
    spoken: "English",
    subtitles: "English, Welsh",
    photo: { src: "/blocks/watch-tonight/record.webp", focus: "50% 50%", side: true },
    type: { width: 110, weight: 900, size: 0.85 },
  },
  {
    id: "four-days",
    title: ["Four Days", "of Snow"],
    minutes: 112,
    mood: "funny",
    year: 2022,
    story:
      "Two families have booked the same cabin. The road closes behind them and there is one box of pasta.",
    spoken: "Finnish, English",
    subtitles: "English, Finnish",
    photo: { src: "/blocks/watch-tonight/cabin.webp", focus: "50% 30%", side: true },
    type: { width: 70, weight: 500, size: 1 },
  },
  {
    id: "lemons",
    title: ["Two Lemons", "and a Lawyer"],
    minutes: 99,
    mood: "funny",
    year: 2021,
    story:
      "A tree drops its fruit on the wrong side of a wall. What could be settled over lunch takes three years.",
    spoken: "Italian",
    subtitles: "English, Italian, German",
    scene: "lemons",
    type: { width: 82, weight: 800, size: 0.98 },
  },
  {
    id: "last-bus",
    title: ["Last Bus", "But One"],
    minutes: 138,
    mood: "funny",
    year: 2017,
    story:
      "The night driver takes a short cut to please a passenger. By morning there are fourteen of them and a goat.",
    spoken: "Turkish",
    subtitles: "English, Turkish",
    scene: "road",
    type: { width: 100, weight: 600, size: 0.95 },
  },
  {
    id: "navy",
    title: ["A Navy", "of Paper"],
    minutes: 58,
    mood: "funny",
    year: 2024,
    story:
      "A village loses its boat race eleven years running, then reads the rules and finds no word about wood.",
    spoken: "Dutch",
    subtitles: "English, Dutch",
    scene: "boats",
    type: { width: 150, weight: 500, size: 0.75 },
  },
  {
    id: "understudies",
    title: ["Under", "studies"],
    minutes: 118,
    mood: "funny",
    year: 2020,
    story:
      "The whole cast is ill, and so are the stand-ins. The cloakroom, the bar and the ticket desk go on instead.",
    spoken: "French",
    subtitles: "English, French",
    scene: "curtain",
    type: { width: 70, weight: 300, size: 1.02, caps: true },
  },
];

export const nameOf = (f: Film) => (f.id === "understudies" ? "Understudies" : f.title.join(" "));

/** 96 becomes 1 h 36, 45 becomes 45 min. */
export const long = (m: number) => {
  const h = Math.floor(m / 60);
  const r = Math.round(m % 60);
  if (!h) return `${r} min`;
  return r ? `${h} h ${String(r).padStart(2, "0")}` : `${h} h`;
};
