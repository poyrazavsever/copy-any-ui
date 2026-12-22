import { REPO } from "@/lib/designs";

/** The benchmarks, newest first. The full write-ups live in the repo's `benchmarks/` folder. */

export interface Shot {
  src: string;
  width: number;
  height: number;
}

export interface Build {
  key: string;
  name: string;
  /** What this build was given that the others were not. */
  setup: string;
  /** The running copy, in public/benchmarks/live. */
  live: string;
  /** Colours behind the site: ground, light, second light. */
  stage: [string, string, string];
  desktop: Shot;
  phone: Shot;
}

/** What was on the table at a step: a picture, a few facts, or words that stayed and went. */
export type Board =
  | (Shot & { alt: string })
  | { facts: [string, string][] }
  | { facts?: undefined; kept: string[]; dropped: string[]; size: string };

export interface Step {
  title: string;
  /** What the agent brought or asked. */
  brought: string;
  /** The answer, shortened. */
  answer: string;
  board: Board;
}

/** Minutes of agent time, drawn to scale. */
export interface Lane {
  name: string;
  parts: { label: string; minutes: number; asks?: boolean }[];
}

export interface Benchmark {
  slug: string;
  number: string;
  title: string;
  /** The name of the made-up business. */
  site: string;
  /** What to try first in the first build. */
  tip: string;
  prompt: string;
  /** One line for the list. */
  verdict: string;
  summary: string;
  builds: Build[];
  flow?: {
    title: string;
    text: string;
    lanes: Lane[];
    steps: Step[];
  };
  sentBack?: { title: string; text: string; items: { asked: string; did: string }[] };
  numbers: { head: string[]; rows: string[][] };
  learned: string[];
  limits: string[];
  source: string;
}

const shot = (scenario: string, file: string, width: number, height: number): Shot => ({
  src: `/benchmarks/${scenario}/${file}.webp`,
  width,
  height,
});

const meze: Benchmark = {
  slug: "meze-restaurant",
  number: "02",
  title: "Meze restaurant",
  site: "Kuytu",
  tip: "Scroll to walk to the cabinet, then press a dish.",
  prompt: "Build a website for Kuytu, a small meze restaurant in Istanbul. The site is in Turkish.",
  verdict: "It asked eight questions first, and built a different restaurant.",
  summary:
    "Twice, the agent went straight to the page and came back with the same idea: a purple tray to turn. The third time drapeui settled the brand before drawing anything, one step at a time. The tray was gone. In its place is a passage you walk down and a lit cabinet you point at.",
  builds: [
    {
      key: "c",
      name: "drapeui, brand first",
      setup: "The prompt plus one line, answers to eight questions, and one round of corrections.",
      live: "meze-c",
      stage: ["#0b261e", "#2f8468", "#7d8f1f"],
      desktop: shot("meze-restaurant", "c-desktop", 1200, 5929),
      phone: shot("meze-restaurant", "c-phone", 375, 7896),
    },
    {
      key: "a",
      name: "drapeui, straight to the page",
      setup: "The prompt plus one line: use drapeui.",
      live: "meze-a",
      stage: ["#24101f", "#8a3a6d", "#b4571f"],
      desktop: shot("meze-restaurant", "a-desktop", 1200, 5929),
      phone: shot("meze-restaurant", "a-phone", 587, 8310),
    },
    {
      key: "b",
      name: "Without drapeui",
      setup: "The prompt, and nothing else.",
      live: "meze-b",
      stage: ["#2a1207", "#c8622a", "#7d2348"],
      desktop: shot("meze-restaurant", "b-desktop", 1200, 4286),
      phone: shot("meze-restaurant", "b-phone", 375, 7210),
    },
  ],
  flow: {
    title: "From one long silence to eight short questions",
    text: "Before, the first thing anyone saw was the finished site. Now each step puts something on the table and waits for an answer, and the page starts after the last yes. The answers here are shortened.",
    lanes: [
      {
        name: "Brand first",
        parts: [
          { label: "Brand, 8 answers", minutes: 23, asks: true },
          { label: "Build", minutes: 16 },
          { label: "Corrections", minutes: 12, asks: true },
        ],
      },
      { name: "Straight to the page", parts: [{ label: "Build", minutes: 20 }] },
      { name: "Without drapeui", parts: [{ label: "Build", minutes: 13 }] },
    ],
    steps: [
      {
        title: "Brief",
        brought:
          "Six short questions: name, place, guests, food, what must stay, what a visitor should do.",
        answer:
          "Nine tables at the end of a dead-end passage. You choose from the cabinet, not from a menu. No beige with terracotta.",
        board: {
          facts: [
            ["Name", "Kuytu"],
            ["Place", "The end of a dead-end passage"],
            ["Size", "Nine tables"],
            ["Must stay", "Choosing from the cabinet"],
            ["Visitors should", "Reserve a table"],
            ["Never", "Beige with terracotta"],
          ],
        },
      },
      {
        title: "References",
        brought:
          "Five real things: old Istanbul street plates, a restaurant lit from inside, two printed menus, and a restaurant site with very few words.",
        answer: "The plate and the light. One plate, not twenty. Drop the patterned menu.",
        board: {
          kept: [
            "One enamel street plate",
            "A lit cabinet in a dark room",
            "Prices in a ruled column",
            "Very few words",
          ],
          dropped: ["Patterned menu cards"],
          size: "text-[6.6cqw]",
        },
      },
      {
        title: "Character",
        brought:
          "One sentence and six words. Quiet, certain, generous. Not nostalgic, mysterious or chic.",
        answer: "Right, but quiet must not end in a timid page.",
        board: {
          kept: ["Quiet", "Certain", "Generous"],
          dropped: ["Nostalgic", "Mysterious", "Chic"],
          size: "text-[9.5cqw]",
        },
      },
      {
        title: "Colour",
        brought:
          "Three palettes on the same small page, with the food in them. The large one is bottle green and lemon. Lemon is only for things you press.",
        answer: "This one. Give each plate more air, and stand the cabinet on something.",
        board: {
          ...shot("meze-restaurant", "step-colour", 1600, 1280),
          alt: "Three palettes with the same cabinet of meze: green and lemon large, blue and red, and aubergine.",
        },
      },
      {
        title: "Typography",
        brought:
          "Three pairs, set in the restaurant’s own words. Three other fonts were dropped along the way: one has no İ, one draws ü as a capital, one draws the lira sign like a pound.",
        answer: "The headline of the first with the text of the second.",
        board: {
          ...shot("meze-restaurant", "step-type", 1600, 1280),
          alt: "The headline “Çıkmazın sonunda dokuz masa” in three typefaces on green.",
        },
      },
      {
        title: "Wordmark",
        brought:
          "Three versions of the name. In the large one, the arm of the T shelters the last U. Kuytu means a sheltered corner.",
        answer: "The one with the shelter. Give the T a short left arm.",
        board: {
          ...shot("meze-restaurant", "step-wordmark", 1600, 1280),
          alt: "Three wordmarks for Kuytu on white enamel plates, the chosen one large.",
        },
      },
      {
        title: "One thing to play with",
        brought:
          "Three ideas, drawn as short comics: point at a dish and it comes, wipe a misted glass, or scroll through the day.",
        answer: "Pointing, because that is how the place works. Keep the walk short.",
        board: {
          ...shot("meze-restaurant", "step-signature", 1600, 1280),
          alt: "Three frames: a lit cabinet at the end of a passage, a hand pointing at a dish, and dishes on the counter.",
        },
      },
      {
        title: "The last yes",
        brought:
          "Everything on one sheet, made with the site’s real components, and the page plan in seven lines.",
        answer: "Two yeses. Build it.",
        board: {
          ...shot("meze-restaurant", "step-lock", 1600, 1280),
          alt: "The finished brand on one sheet: headline, plate, six colours, a price list and a form in light and dark.",
        },
      },
    ],
  },
  sentBack: {
    title: "Then it was sent back once",
    text: "The first version went through the same hands-on test as every build, and came back with eight notes. These are five of them.",
    items: [
      {
        asked: "I pressed the cabinet in the distance and nothing happened.",
        did: "Pressing it now walks you there.",
      },
      {
        asked: "The food is small for its shelves.",
        did: "Every dish is 20 to 25% bigger, without the wide gaps.",
      },
      {
        asked: "The headline sits on door frames and rails.",
        did: "The wall behind it is quiet, and its doors appear as you walk.",
      },
      {
        asked: "The opening hours are the one ordinary section.",
        did: "18.00 and 01.00 now stand in huge numerals over one shelf: full on the left, nearly empty on the right.",
      },
      {
        asked: "On a phone I can’t press the top of most dishes.",
        did: "All of every dish answers now.",
      },
    ],
  },
  numbers: {
    head: ["", "Brand first", "Straight to the page", "Without drapeui"],
    rows: [
      ["Agent’s working time", "51 min", "20 min", "13 min"],
      ["Tokens the agent wrote", "169,974", "87,292", "57,993"],
      ["Steps answered, reviews", "8 and 1", "none", "none"],
      ["Accessibility violations", "0", "0", "0"],
      ["Page width on a 375px phone", "375px", "587px, broken", "375px"],
      ["Type styles on the page", "11", "17", "15"],
      ["Script, compressed", "160 KB", "180 KB", "243 KB"],
    ],
  },
  learned: [
    "Pressing something you can see must always do something, even before it is in reach. That is a rule now.",
    "The step-by-step brand work is now where drapeui starts, before any page.",
    "Scrolling, or the object itself, moves a picture. Sliders are only for amounts.",
    "Fonts are checked for every letter and sign the language needs, by looking at them and not only by script.",
    "The earlier build was wider than a phone because drapeui’s own CSS beat Tailwind’s classes. That is fixed in every recipe.",
  ],
  limits: [
    "The three builds did not get the same help. The new one could ask questions, look at its own renders and fix things after a review. That is the point of the new way of working, but it is not a like-for-like race.",
    "Claude answered the questions in the owner’s place, so the taste in those answers is partly its own.",
    "One run each. Nobody has judged the three without knowing which is which.",
  ],
  source: `${REPO}/blob/main/benchmarks/02-restaurant/results.md`,
};

const ceramics: Benchmark = {
  slug: "ceramics-studio",
  number: "01",
  title: "Ceramics studio",
  site: "Kiln & Tide",
  tip: "Turn the pots with the pointer.",
  prompt:
    "Build a website for Kiln & Tide, a small ceramics studio by the sea that runs weekly classes and sells a few pieces. (The full brief also listed the pages and what each one must do.)",
  verdict: "The site without drapeui looked better. That is why we kept going.",
  summary:
    "Both sites worked, passed every accessibility check and even chose the same two fonts. The one made without drapeui had pots you could turn and a richer range of glazes. The one made with it was tidy and plain, and cost 55% more tokens.",
  builds: [
    {
      key: "b",
      name: "Without drapeui",
      setup: "The brief, and nothing else.",
      live: "ceramics-b",
      stage: ["#24160f", "#b5653f", "#2f6b6f"],
      desktop: shot("ceramics-studio", "b-desktop", 1200, 4423),
      phone: shot("ceramics-studio", "b-phone", 375, 6600),
    },
    {
      key: "a",
      name: "With drapeui",
      setup: "The brief plus the GitHub and npm links.",
      live: "ceramics-a",
      stage: ["#0d1a22", "#3f7f93", "#b08a5b"],
      desktop: shot("ceramics-studio", "a-desktop", 1200, 3601),
      phone: shot("ceramics-studio", "a-phone", 375, 7232),
    },
  ],
  numbers: {
    head: ["", "Without drapeui", "With drapeui"],
    rows: [
      ["Time to deliver", "26 min", "24 min"],
      ["Tokens", "185,956", "287,464"],
      ["Accessibility violations", "0", "0"],
      ["Pages wider than a phone", "0", "0"],
      ["Script per page", "208 to 227 KB", "191 to 201 KB"],
    ],
  },
  learned: [
    "The drapeui skills mostly told the agent what not to do. We loosened them and now ask for one thing on every site that people can touch and play with.",
    "They were written with software products in mind. Studios, shops and restaurants now have guidance of their own.",
    "Objects were left to the agent. There are recipes for them now: things that turn, come apart and change shape.",
  ],
  limits: [
    "One run for each side, so small differences are noise.",
    "One person judged the looks, and knew which site was which.",
  ],
  source: `${REPO}/blob/main/benchmarks/01-ceramics-studio/results.md`,
};

export const benchmarks: Benchmark[] = [meze, ceramics];

export const getBenchmark = (slug: string) => benchmarks.find((b) => b.slug === slug);
