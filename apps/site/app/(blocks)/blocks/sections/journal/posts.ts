export const topics = ["Everything", "Sound", "Image", "Type"] as const;
export type Topic = (typeof topics)[number];

export type Post = {
  id: string;
  topic: Exclude<Topic, "Everything">;
  title: string;
  intro: string;
  minutes: number;
};

// Newest first. Photos from Unsplash: ShareGrid (lens), Egor Komarov (knobs), Bruno Martins (woodtype),
// Wan San Yip (aperture), Alex Zaj (typewriter), Stephen Harlan (turntable), Chris J. Davis (keys),
// Coppa Cover (patch), Curtis Thornton (typecase), GVZ 42 (toggles); Colin Lloyd (glass),
// Yael Yañez (dark-lens).
export const posts: Post[] = [
  {
    id: "lens",
    topic: "Image",
    title: "One lens for a whole year",
    intro: "Twelve months with a single 85 mm. By March I had stopped missing the other four.",
    minutes: 9,
  },
  {
    id: "knobs",
    topic: "Sound",
    title: "A knob should tell you where it is",
    intro: "Notes from restoring a mixer with the lights off, and what the hand reads first.",
    minutes: 6,
  },
  {
    id: "woodtype",
    topic: "Type",
    title: "The ampersand nobody wanted",
    intro: "It sat in a drawer in Leipzig for sixty years. Then a poster needed exactly one.",
    minutes: 4,
  },
  {
    id: "aperture",
    topic: "Image",
    title: "Seven blades and a bit of light",
    intro: "Why the shape of a hole decides how soft the evening looks in your pictures.",
    minutes: 7,
  },
  {
    id: "typewriter",
    topic: "Type",
    title: "Letters that hit the page",
    intro: "A typewriter leaves a dent. We tried to work out why a screen feels so flat.",
    minutes: 5,
  },
  {
    id: "turntable",
    topic: "Sound",
    title: "Side B starts with a walk",
    intro: "In defence of the twenty minutes a record gives you before asking for your hands.",
    minutes: 8,
  },
  {
    id: "keys",
    topic: "Type",
    title: "Typing on something you built",
    intro: "Ninety switches, one bad solder joint, and a board that finally sounds right.",
    minutes: 6,
  },
  {
    id: "patch",
    topic: "Sound",
    title: "Twenty-eight holes, no manual",
    intro: "Learning a synthesizer the slow way, one cable a day for a month.",
    minutes: 11,
  },
  {
    id: "glass",
    topic: "Image",
    title: "What wide glass does to a room",
    intro: "Corners bend, ceilings lift, and nobody ever recognises their own kitchen.",
    minutes: 5,
  },
  {
    id: "typecase",
    topic: "Type",
    title: "Sorting a drawer of lead",
    intro: "Two afternoons, one missing k, and a better understanding of the upper case.",
    minutes: 7,
  },
  {
    id: "toggles",
    topic: "Sound",
    title: "The switch that clicks twice",
    intro: "Field recordings from a control room that has been quiet since 1991.",
    minutes: 4,
  },
  {
    id: "dark-lens",
    topic: "Image",
    title: "Photographing black on black",
    intro: "One lamp, one card, and a great deal of patience with dust.",
    minutes: 6,
  },
];
