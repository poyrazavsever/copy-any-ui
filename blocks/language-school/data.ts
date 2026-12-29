export type Lang = "es" | "it" | "tr" | "de" | "fr" | "pt";
export type Level = "A1" | "A2" | "B1" | "B2";
export type Day = 0 | 1 | 2 | 3;

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday"] as const;
export const TIMES = ["18:00", "19:45"] as const;
export const ENDS = ["19:30", "21:15"] as const;

/** Ten weeks, one or two evenings of 90 minutes: 10 x £16, 20 x £15. */
export const PRICE = {
  1: { evenings: 10, each: 16, total: 160 },
  2: { evenings: 20, each: 15, total: 300 },
} as const;

/** The tiles of a sentence are split at "|". Capitals and commas are the hints. */
type Sentence = { words: string; means: string };

export type Language = {
  id: Lang;
  name: string;
  mark: "question" | "exclaim" | "ask" | "quote" | "chevrons" | "comma";
  teacher: string;
  first: string;
  from: string;
  letter: string;
  nag: string;
  sentences: Sentence[];
  free: { day: Day; date: string; time: string; room: number };
};

export const LANGUAGES: Language[] = [
  {
    id: "es",
    name: "Spanish",
    mark: "ask",
    teacher: "Itziar Arriaga",
    first: "Itziar",
    from: "Bilbao",
    letter: "ñ",
    nag: "Año is a year. Leave off the wave and it is something very rude.",
    sentences: [
      { words: "¿Me|pone|un|café,|por|favor?", means: "Could I have a coffee, please?" },
      { words: "¿Dónde|está|la|estación|de|tren?", means: "Where is the train station?" },
      { words: "No|como|carne,|gracias.", means: "I don't eat meat, thank you." },
      {
        words: "¿Puede|hablar|más|despacio,|por|favor?",
        means: "Can you speak more slowly, please?",
      },
      { words: "La|cuenta,|por|favor.", means: "The bill, please." },
    ],
    free: { day: 0, date: "4 January", time: "18:00", room: 1 },
  },
  {
    id: "it",
    name: "Italian",
    mark: "exclaim",
    teacher: "Davide Fantoni",
    first: "Davide",
    from: "Ferrara",
    letter: "nn",
    nag: "Nono is ninth, nonno is your grandfather. He will make you hold the n.",
    sentences: [
      { words: "Vorrei|un|caffè,|per|favore.", means: "I'd like a coffee, please." },
      { words: "Dov'è|la|fermata|dell'autobus?", means: "Where is the bus stop?" },
      { words: "Quanto|costa|questo|formaggio?", means: "How much is this cheese?" },
      {
        words: "Può|parlare|più|lentamente,|per|favore?",
        means: "Can you speak more slowly, please?",
      },
      { words: "Il|conto,|per|favore.", means: "The bill, please." },
    ],
    free: { day: 0, date: "4 January", time: "19:15", room: 1 },
  },
  {
    id: "tr",
    name: "Turkish",
    mark: "question",
    teacher: "Nilgün Saraç",
    first: "Nilgün",
    from: "İzmir",
    letter: "ı",
    nag: "With a dot and without one, i and ı are two different letters. Both count.",
    sentences: [
      { words: "Bir|çay|alabilir|miyim,|lütfen?", means: "Could I have a tea, please?" },
      { words: "İstasyon|buraya|yakın|mı?", means: "Is the station near here?" },
      { words: "Bu|otobüs|merkeze|gidiyor|mu?", means: "Does this bus go to the centre?" },
      {
        words: "Biraz|daha|yavaş|konuşur|musunuz?",
        means: "Could you speak a little more slowly?",
      },
      { words: "Hesabı|alabilir|miyiz,|lütfen?", means: "Could we have the bill, please?" },
    ],
    free: { day: 2, date: "6 January", time: "18:00", room: 2 },
  },
  {
    id: "de",
    name: "German",
    mark: "quote",
    teacher: "Anneliese Vogt",
    first: "Anneliese",
    from: "Leipzig",
    letter: "ß",
    nag: "It is an s, never a b. She has a jar for it, and the jar buys the cake.",
    sentences: [
      {
        words: "Ich|hätte|gern|einen|Kaffee,|bitte.",
        means: "I'd like a coffee, please.",
      },
      { words: "Wo|ist|der|nächste|Bahnhof?", means: "Where is the nearest station?" },
      { words: "Ist|dieser|Platz|noch|frei?", means: "Is this seat still free?" },
      {
        words: "Können|Sie|bitte|langsamer|sprechen?",
        means: "Can you speak more slowly, please?",
      },
      { words: "Wir|möchten|bitte|zahlen.", means: "We'd like to pay, please." },
    ],
    free: { day: 1, date: "5 January", time: "18:00", room: 1 },
  },
  {
    id: "fr",
    name: "French",
    mark: "chevrons",
    teacher: "Bastien Roucou",
    first: "Bastien",
    from: "Toulouse",
    letter: "ç",
    nag: "The little hook keeps the c soft: français, garçon, ça va. Never skip it.",
    sentences: [
      { words: "Un|café,|s'il|vous|plaît.", means: "A coffee, please." },
      { words: "Excusez-moi,|où|est|la|gare\u00a0?", means: "Excuse me, where is the station?" },
      { words: "Est-ce que|cette|place|est|libre\u00a0?", means: "Is this seat free?" },
      {
        words: "Pouvez-vous|parler|plus|lentement\u00a0?",
        means: "Can you speak more slowly?",
      },
      { words: "L'addition,|s'il|vous|plaît.", means: "The bill, please." },
    ],
    free: { day: 1, date: "5 January", time: "19:15", room: 1 },
  },
  {
    id: "pt",
    name: "Portuguese",
    mark: "comma",
    teacher: "Catarina Lobo",
    first: "Catarina",
    from: "Porto",
    letter: "ó",
    nag: "Avó is grandmother, avô is grandfather. One hat changes the whole family.",
    sentences: [
      { words: "Queria|um|café,|por|favor.", means: "I'd like a coffee, please." },
      {
        words: "Onde|fica|a|estação|de|comboios?",
        means: "Where is the train station?",
      },
      { words: "Este|lugar|está|livre?", means: "Is this seat free?" },
      {
        words: "Pode|falar|mais|devagar,|por|favor?",
        means: "Can you speak more slowly, please?",
      },
      { words: "A|conta,|por|favor.", means: "The bill, please." },
    ],
    free: { day: 2, date: "6 January", time: "19:15", room: 2 },
  },
];

export const byId = (id: Lang) => LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0];

export const LEVELS: { id: Level; can: string; next: string }[] = [
  {
    id: "A1",
    can: "Hello, thank you, and then I point.",
    next: "By the end you order, ask the way and introduce your family.",
  },
  {
    id: "A2",
    can: "I can order, ask the way and buy a ticket.",
    next: "By the end you tell somebody what you did last weekend.",
  },
  {
    id: "B1",
    can: "I can tell you about my weekend, slowly.",
    next: "By the end you handle a phone call and a landlord.",
  },
  {
    id: "B2",
    can: "I can argue about a film and sometimes win.",
    next: "By the end you follow the news and get most of the jokes.",
  },
];

/** A slot is day * 2 + (0 for 18:00, 1 for 19:45). Slot 7 is the Thursday conversation table. */
export type Course = { id: string; lang: Lang; level: Level; slots: number[] };
const plan: Record<Lang, [Level, number[]][]> = {
  es: [
    ["A1", [0, 4]],
    ["A1", [3]],
    ["A2", [1, 5]],
    ["B1", [2]],
    ["B2", [6]],
  ],
  it: [
    ["A1", [2, 6]],
    ["A1", [0]],
    ["A2", [4]],
    ["B1", [1, 5]],
    ["B2", [3]],
  ],
  tr: [
    ["A1", [0, 4]],
    ["A1", [6]],
    ["A2", [1, 5]],
    ["B1", [2]],
    ["B2", [3]],
  ],
  de: [
    ["A1", [2, 6]],
    ["A1", [5]],
    ["A2", [0, 4]],
    ["B1", [3]],
    ["B2", [1]],
  ],
  fr: [
    ["A1", [1, 5]],
    ["A1", [2]],
    ["A2", [6]],
    ["B1", [0, 4]],
    ["B2", [3]],
  ],
  pt: [
    ["A1", [2, 6]],
    ["A1", [1]],
    ["A2", [0, 4]],
    ["B1", [3]],
    ["B2", [5]],
  ],
};

export const TABLE_SLOT = 7;
export const dayOf = (slot: number) => Math.floor(slot / 2) as Day;
export const COURSES: Course[] = LANGUAGES.flatMap(({ id }) =>
  plan[id].map(([level, slots]) => ({ id: `${id}-${slots.join("-")}`, lang: id, level, slots })),
);

/** Ten teaching weeks each; a comma is a week off, after that many weeks. */
export const TERMS = [
  {
    name: "Spring",
    from: "Mon 11 January",
    to: "Thu 25 March",
    commas: [5],
    off: "No classes 15 to 18 February",
  },
  {
    name: "Summer",
    from: "Mon 19 April",
    to: "Thu 8 July",
    commas: [2, 5],
    off: "No classes 3 to 6 May and 31 May to 3 June",
  },
  {
    name: "Autumn",
    from: "Mon 13 September",
    to: "Thu 25 November",
    commas: [6],
    off: "No classes 25 to 28 October",
  },
];

export const TOPICS = [
  { date: "14 January", topic: "The worst meal you ever cooked" },
  { date: "21 January", topic: "The street you grew up on" },
  { date: "28 January", topic: "Something you will never lend" },
  { date: "4 February", topic: "Directions to your house, no hands" },
];
