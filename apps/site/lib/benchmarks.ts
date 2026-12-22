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
    /** The word boards: ground, text, the line through what was dropped. */
    ink: [string, string, string];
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
    ink: ["#0f3b30", "#f3f9f5", "#f4dc2c"],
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

const dental: Benchmark = {
  slug: "dental-clinic",
  number: "03",
  title: "Dental clinic",
  site: "Yirmilik",
  tip: "Scroll to the five steps, then raise your hand.",
  prompt:
    "Build a website for Yirmilik, a small dental clinic in Izmir. The site is in Turkish. (Yirmilik means both a wisdom tooth and a twenty.)",
  verdict: "It asked where the pictures should come from. Then the gum became a hillside.",
  summary:
    "This time both agents could ask questions, look at their own work and get one round of corrections. Both chose gum pink, and both let the k lean like a wisdom tooth. The one without drapeui built five friendly, useful pages in half the time. The one with drapeui built one page as a single engraving, with a hand you can raise to stop everything.",
  builds: [
    {
      key: "a",
      name: "With drapeui",
      setup:
        "The prompt plus one line: use drapeui. It also had an image tool, and used 24.5 credits.",
      live: "dental-a",
      stage: ["#1d1436", "#ec6a93", "#006b45"],
      desktop: shot("dental-clinic", "a-desktop", 1200, 10034),
      phone: shot("dental-clinic", "a-phone", 375, 11298),
    },
    {
      key: "b",
      name: "Without drapeui",
      setup: "The prompt, the same answers, and one round of corrections.",
      live: "dental-b",
      stage: ["#141a4d", "#f0a396", "#d9a91c"],
      desktop: shot("dental-clinic", "b-desktop", 1200, 5311),
      phone: shot("dental-clinic", "b-phone", 375, 8064),
    },
  ],
  flow: {
    title: "Nine short answers, and one of them was about money",
    text: "Drawings made in code came out flat. So drapeui got a new step while this site was being built: the agent looks for an image tool, says what it would cost, and waits for a yes. The answers here are shortened.",
    lanes: [
      {
        name: "With drapeui",
        parts: [
          { label: "Brand, 8 answers", minutes: 19, asks: true },
          { label: "Build", minutes: 18 },
          { label: "Picture styles", minutes: 11, asks: true },
          { label: "Build, redrawn", minutes: 23 },
          { label: "Corrections", minutes: 17, asks: true },
        ],
      },
      {
        name: "Without drapeui",
        parts: [
          { label: "Build", minutes: 27 },
          { label: "Corrections", minutes: 14, asks: true },
        ],
      },
    ],
    ink: ["#1d1436", "#ffffff", "#ff93b0"],
    steps: [
      {
        title: "Brief",
        brought: "What the clinic does, who comes, what must stay, what a visitor should do.",
        answer:
          "Adults who put it off for years, from fear or shame. We explain everything before we touch anything. No teeth with smiling faces.",
        board: {
          facts: [
            ["Name", "Yirmilik"],
            ["Place", "A slope above the bay"],
            ["Size", "Two dentists, three chairs"],
            ["Known for", "Wisdom teeth"],
            ["Visitors should", "Ask for an appointment"],
            ["Never", "Prices, promises, beige"],
          ],
        },
      },
      {
        title: "References",
        brought:
          "An airline safety card from 1968, molars from an old textbook, a doctor’s drawings of the body as a building, and the public lift in the clinic’s own street.",
        answer: "The safety card and the molars lead. The lift may go down inside the tooth.",
        board: {
          kept: [
            "Tells you what happens next",
            "A plain, heavy tooth",
            "The body as a building",
            "A lift inside a slope",
          ],
          dropped: ["Aged paper"],
          size: "text-[6.2cqw]",
        },
      },
      {
        title: "Character",
        brought: "The calm person who says exactly what happens next, with a straight face.",
        answer: "Yes. The joke is on the tooth, never on the patient.",
        board: {
          kept: ["Calm", "Exact", "Dry"],
          dropped: ["Cute", "Soothing", "Clinical"],
          size: "text-[9.5cqw]",
        },
      },
      {
        title: "Colour",
        brought:
          "Three walls. The large one is a gum, so the teeth simply sit in it. The green of an exit sign is only for things you press.",
        answer: "The gum. Nobody else could own it.",
        board: {
          ...shot("dental-clinic", "step-colour", 1600, 1280),
          alt: "Three palettes with the same row of teeth: gum pink large, yellow with black, and orange with navy.",
        },
      },
      {
        title: "Typography",
        brought:
          "Three pairs in the clinic’s own words. Three more fonts were dropped, because they lack Turkish letters or lose the mark on ğ.",
        answer: "The first, and much bigger.",
        board: {
          ...shot("dental-clinic", "step-type", 1600, 1280),
          alt: "The headline “Önce anlatırız. Sonra, isterseniz, başlarız.” in three typefaces on pink.",
        },
      },
      {
        title: "Wordmark",
        brought:
          "Three versions of the name. In the large one, the last letter arrives late and leans.",
        answer: "The leaning k.",
        board: {
          ...shot("dental-clinic", "step-wordmark", 1600, 1280),
          alt: "Three wordmarks for Yirmilik: with a leaning k large, in capitals, and with a k that is half risen.",
        },
      },
      {
        title: "One thing to play with",
        brought:
          "Scrolling plays the visit in five steps, and a raised hand stops it. Or the tooth as a building with a lift. Or a tray of tools.",
        answer: "The hand first, the lift for the treatments. Not the tray, that frightens people.",
        board: {
          ...shot("dental-clinic", "step-signature", 1600, 1280),
          alt: "Frames of the visit with a green hand button and the word Durduk, and three frames of a lift beside a tooth.",
        },
      },
      {
        title: "The last yes",
        brought: "Everything on one sheet, in light and dark, with a plan for the page.",
        answer: "Yes to both. Build it.",
        board: {
          ...shot("dental-clinic", "step-lock", 1600, 1280),
          alt: "The brand on one sheet: the name over three teeth, a raised hand, six colours, type and a form in light and dark.",
        },
      },
      {
        title: "Pictures",
        brought:
          "“May I use Higgsfield, up to 15 images and 40 credits?” Then three styles, shown on the real first screen.",
        answer: "Yes, with a limit. The textbook engraving, for everything on the site.",
        board: {
          ...shot("dental-clinic", "step-pictures", 1600, 1280),
          alt: "The first screen in three drawing styles: engraving large, stone lithograph and linocut.",
        },
      },
    ],
  },
  sentBack: {
    title: "Both were sent back once",
    text: "Each site got eight notes after a hands-on test, and each agent fixed all eight. The first three are from the site with drapeui, the last two from the one without.",
    items: [
      {
        asked: "The wisdom tooth no longer touches its neighbour. The whole joke is that it leans.",
        did: "It leans from the first moment, whole and visible at every width.",
      },
      {
        asked: "What a step will feel like is the smallest text in the scene.",
        did: "It is now as large as the step itself, and the page went from 11 text styles to 7.",
      },
      {
        asked: "On a short phone the raised hand is a toy.",
        did: "The teeth shrink and move up, so the hand gets the room.",
      },
      {
        asked: "Nobody will discover that the teeth can be pressed.",
        did: "The teeth introduce themselves, and a small hand taps one until you do.",
      },
      {
        asked: "The site is completely still.",
        did: "The tooth comes up late and pushes its neighbours, and the extraction moves with the scroll.",
      },
    ],
  },
  numbers: {
    head: ["", "With drapeui", "Without drapeui"],
    rows: [
      ["Agent’s working time", "89 min", "41 min"],
      ["Tokens the agent wrote", "215,958", "113,350"],
      ["Image tool", "10 images, 24.5 credits", "none"],
      ["Pages", "1", "5"],
      ["Accessibility violations", "0", "0"],
      ["Page width on a 375px phone", "375px", "375px"],
      ["Type styles on the first page", "7", "13"],
      ["Script per page, compressed", "162 KB", "180 KB"],
      ["Dark mode", "yes", "no"],
    ],
  },
  learned: [
    "drapeui now asks how the pictures will be made: your own photos, an image tool you pay for, or code. It names the cost and a limit, and spends nothing before a yes.",
    "Pictures that must move are made as separate pieces, so one tooth can lean, split and leave.",
    "A calm design that said “never bounce” lost its calm motion, because one word was read on its own. Words a design turns down no longer count.",
    "Borders strong enough to see were dropped from form fields without a word. They stay now.",
    "Dark surfaces follow the design’s own dark colour when the light ones would clash.",
  ],
  limits: [
    "Only the build with drapeui had an image tool. Part of the difference in looks comes from there, and it cost credits as well as time.",
    "Claude answered both agents in the owner’s place, with the same facts. The correction notes were different, because the sites were.",
    "One run each, and nobody has judged them without knowing which is which. The medical texts are the agents’ own and no dentist has checked them.",
  ],
  source: `${REPO}/blob/main/benchmarks/03-dental-clinic/results.md`,
};

export const benchmarks: Benchmark[] = [dental, meze, ceramics];

export const getBenchmark = (slug: string) => benchmarks.find((b) => b.slug === slug);
