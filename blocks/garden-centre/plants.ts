/** Everything the page knows: plants, answers, the planting plan and the prices. */

export const QUESTIONS = [
  {
    id: "light",
    ask: "It gets",
    options: [
      { id: "sun", label: "Full sun" },
      { id: "half", label: "Half shade" },
      { id: "shade", label: "Shade" },
    ],
  },
  {
    id: "soil",
    ask: "The soil is",
    options: [
      { id: "sand", label: "Sandy" },
      { id: "loam", label: "Crumbly" },
      { id: "clay", label: "Clay" },
    ],
  },
  {
    id: "water",
    ask: "I water",
    options: [
      { id: "forget", label: "I forget" },
      { id: "weekly", label: "Weekly" },
      { id: "often", label: "Most days" },
    ],
  },
] as const;

export type Light = "sun" | "half" | "shade";
export type Soil = "sand" | "loam" | "clay";
export type Water = "forget" | "weekly" | "often";
export type Answers = { light: Light; soil: Soil; water: Water };

export type PlantId =
  | "lavender"
  | "sedum"
  | "coneflower"
  | "daylily"
  | "grass"
  | "cranesbill"
  | "mantle"
  | "anemone"
  | "astilbe"
  | "hydrangea"
  | "hosta"
  | "fern"
  | "hellebore"
  | "epimedium"
  | "iris"
  | "seal"
  | "lilyturf";

export type Plant = {
  id: PlantId;
  name: string;
  latin: string;
  /** Grown height and spread in centimetres. */
  tall: number;
  wide: number;
  price: number;
  light: Light[];
  soil: Soil[];
  water: Water[];
  /** Takes full sun as long as it is watered often. */
  sunIfWet?: boolean;
  /** The soil it does best in, when it takes more than one. */
  loves?: Soil;
  why: string;
  /** The one job of its year. Month 0 is January. */
  month: number;
  job: string;
  /** Leaf and flower colour in the plan. */
  leaf: string;
  bloom: string;
};

const ANY: Soil[] = ["sand", "loam", "clay"];

export const PLANTS: Plant[] = [
  {
    id: "lavender",
    name: "Lavender",
    latin: "Lavandula angustifolia 'Hidcote'",
    tall: 60,
    wide: 60,
    price: 7.5,
    light: ["sun"],
    soil: ["sand", "loam"],
    water: ["forget"],
    why: "Hates wet feet",
    month: 7,
    job: "Trim the lavender as the flowers fade. Stay out of the old bare wood.",
    leaf: "#8f9f86",
    bloom: "#6a4a9e",
  },
  {
    id: "sedum",
    name: "Sedum",
    latin: "Hylotelephium 'Herbstfreude'",
    tall: 60,
    wide: 50,
    price: 6.5,
    light: ["sun"],
    soil: ["sand", "loam"],
    water: ["forget"],
    why: "Keeps water in its leaves",
    month: 1,
    job: "Snap off last year's sedum stems. New buds are waiting at the base.",
    leaf: "#8ea35c",
    bloom: "#c0507f",
  },
  {
    id: "coneflower",
    name: "Coneflower",
    latin: "Echinacea purpurea",
    tall: 90,
    wide: 45,
    price: 8,
    light: ["sun"],
    soil: ANY,
    water: ["forget", "weekly"],
    loves: "sand",
    why: "Bees all August",
    month: 2,
    job: "Cut the old coneflower stems down. The finches have had the seed.",
    leaf: "#5f7430",
    bloom: "#c9378c",
  },
  {
    id: "daylily",
    name: "Daylily",
    latin: "Hemerocallis 'Stella de Oro'",
    tall: 45,
    wide: 50,
    price: 7,
    light: ["sun", "half"],
    soil: ANY,
    water: ["forget", "weekly", "often"],
    loves: "clay",
    why: "Each flower lasts a day",
    month: 8,
    job: "Pull away the brown daylily leaves. They come off by hand.",
    leaf: "#7c9138",
    bloom: "#e3b32c",
  },
  {
    id: "grass",
    name: "Silver grass",
    latin: "Miscanthus sinensis 'Morning Light'",
    tall: 150,
    wide: 110,
    price: 14,
    light: ["sun"],
    soil: ANY,
    water: ["forget", "weekly", "often"],
    why: "Stands all winter",
    month: 1,
    job: "Cut the silver grass to 10 cm before the new shoots come up through it.",
    leaf: "#a3ae72",
    bloom: "#b58a92",
  },
  {
    id: "cranesbill",
    name: "Cranesbill",
    latin: "Geranium macrorrhizum 'Bevan's Variety'",
    tall: 40,
    wide: 60,
    price: 6,
    light: ["sun", "half", "shade"],
    soil: ANY,
    water: ["forget", "weekly"],
    loves: "loam",
    why: "Smothers weeds for you",
    month: 6,
    job: "Shear the cranesbill once it has flowered. Fresh leaves follow.",
    leaf: "#6f8a38",
    bloom: "#c4157a",
  },
  {
    id: "mantle",
    name: "Lady’s mantle",
    latin: "Alchemilla mollis",
    tall: 45,
    wide: 60,
    price: 5.5,
    light: ["sun", "half"],
    soil: ANY,
    water: ["forget", "weekly", "often"],
    loves: "clay",
    why: "Holds rain in beads",
    month: 6,
    job: "Cut lady's mantle to the ground before it seeds into the path.",
    leaf: "#86a052",
    bloom: "#c6cc4a",
  },
  {
    id: "anemone",
    name: "Japanese anemone",
    latin: "Anemone 'September Charm'",
    tall: 90,
    wide: 50,
    price: 8.5,
    light: ["sun", "half", "shade"],
    soil: ANY,
    water: ["weekly", "often"],
    loves: "loam",
    why: "Flowers when others stop",
    month: 10,
    job: "Cut the anemone stems down once they turn brown.",
    leaf: "#4f6a30",
    bloom: "#e07fb4",
  },
  {
    id: "astilbe",
    name: "Astilbe",
    latin: "Astilbe chinensis 'Purpurkerze'",
    tall: 100,
    wide: 45,
    price: 8,
    light: ["half", "shade"],
    sunIfWet: true,
    soil: ANY,
    water: ["often"],
    loves: "clay",
    why: "Drinks all you give it",
    month: 2,
    job: "Cut off the old astilbe plumes and lay compost around the crown.",
    leaf: "#4f6a30",
    bloom: "#b52a86",
  },
  {
    id: "hydrangea",
    name: "Hydrangea",
    latin: "Hydrangea macrophylla",
    tall: 120,
    wide: 110,
    price: 18,
    light: ["half"],
    sunIfWet: true,
    soil: ANY,
    water: ["weekly", "often"],
    loves: "loam",
    why: "Droops, drinks, forgives",
    month: 3,
    job: "Take off the old hydrangea heads, just above the first fat buds.",
    leaf: "#5d7a34",
    bloom: "#d978ae",
  },
  {
    id: "hosta",
    name: "Hosta",
    latin: "Hosta 'Halcyon'",
    tall: 40,
    wide: 70,
    price: 9,
    light: ["half", "shade"],
    soil: ANY,
    water: ["weekly", "often"],
    loves: "clay",
    why: "Blue leaves, bold in shade",
    month: 2,
    job: "Split big hostas with a spade before the leaves unroll.",
    leaf: "#6d8f82",
    bloom: "#a99bc9",
  },
  {
    id: "fern",
    name: "Male fern",
    latin: "Dryopteris filix-mas",
    tall: 100,
    wide: 90,
    price: 9.5,
    light: ["half", "shade"],
    soil: ANY,
    water: ["forget", "weekly", "often"],
    loves: "loam",
    why: "Asks for nothing",
    month: 2,
    job: "Cut off last year's fern fronds before the new ones uncurl.",
    leaf: "#557030",
    bloom: "#8ba14a",
  },
  {
    id: "hellebore",
    name: "Lenten rose",
    latin: "Helleborus × hybridus",
    tall: 45,
    wide: 45,
    price: 11,
    light: ["half", "shade"],
    soil: ANY,
    water: ["forget", "weekly"],
    loves: "clay",
    why: "In flower by February",
    month: 0,
    job: "Cut the old hellebore leaves away so you can see the flowers.",
    leaf: "#46602f",
    bloom: "#9c2f6b",
  },
  {
    id: "epimedium",
    name: "Barrenwort",
    latin: "Epimedium × versicolor 'Sulphureum'",
    tall: 30,
    wide: 50,
    price: 7.5,
    light: ["half", "shade"],
    soil: ANY,
    water: ["forget", "weekly"],
    loves: "loam",
    why: "Grows under trees",
    month: 1,
    job: "Shear the barrenwort to the ground. The flowers come up first.",
    leaf: "#7d9440",
    bloom: "#e6cf55",
  },
  {
    id: "iris",
    name: "Stinking iris",
    latin: "Iris foetidissima",
    tall: 60,
    wide: 50,
    price: 6.5,
    light: ["half", "shade"],
    soil: ANY,
    water: ["forget", "weekly"],
    loves: "sand",
    why: "Smells only if you crush it",
    month: 3,
    job: "Pull out the tatty iris leaves. Leave the rest, it is evergreen.",
    leaf: "#3f5a2c",
    bloom: "#e2662a",
  },
  {
    id: "seal",
    name: "Solomon’s seal",
    latin: "Polygonatum × hybridum",
    tall: 80,
    wide: 55,
    price: 9,
    light: ["half", "shade"],
    soil: ANY,
    water: ["weekly", "often"],
    loves: "loam",
    why: "Bells under every stem",
    month: 5,
    job: "Look under the leaves of Solomon's seal for grey sawfly grubs. Pick them off.",
    leaf: "#6f8a4a",
    bloom: "#eef0dc",
  },
  {
    id: "lilyturf",
    name: "Lilyturf",
    latin: "Liriope muscari",
    tall: 35,
    wide: 45,
    price: 7,
    light: ["half", "shade"],
    soil: ["sand", "loam"],
    water: ["forget", "weekly"],
    loves: "sand",
    why: "Violet spikes in autumn",
    month: 2,
    job: "Cut off last year’s tired lilyturf leaves before new ones start.",
    leaf: "#48662f",
    bloom: "#7d55ad",
  },
];

const byId = new Map(PLANTS.map((p) => [p.id, p]));

export function plant(id: PlantId): Plant {
  const found = byId.get(id);
  if (!found) throw new Error(`No plant called ${id}`);
  return found;
}

export function suits(p: Plant, a: Answers) {
  const light =
    p.light.includes(a.light) || (a.light === "sun" && a.water === "often" && !!p.sunIfWet);
  return light && p.soil.includes(a.soil) && p.water.includes(a.water);
}

/** Specialists first: a plant that likes few gardens gets the garden it likes. */
const rank = (p: Plant, a: Answers) =>
  p.light.length + p.soil.length + p.water.length - (p.loves === a.soil ? 2 : 0);

/** Five plants that suit the answers, in their order from left to right. */
export function choose(a: Answers): PlantId[] {
  const best = PLANTS.filter((p) => suits(p, a))
    .sort((x, y) => rank(x, a) - rank(y, a))
    .slice(0, 5)
    .sort((x, y) => y.tall - x.tall || x.wide - y.wide);
  // The tallest stands left of the middle, the second right of it, low ones between.
  return [2, 0, 4, 1, 3].flatMap((i) => best[i]?.id ?? []);
}

export const BED = { long: 300, deep: 150 };

export type Spot = { id: PlantId; x: number; y: number; r: number; key: string };

/** Tall ones at the back, two low ones by turns at the front, each with its full spread. */
export function plan(ids: PlantId[]): Spot[] {
  const [a, b, c, d, e] = ids.map(plant).sort((x, y) => y.tall - x.tall || y.wide - x.wide);
  if (!a || !b || !c || !d || !e) return [];
  const width = (row: Plant[]) => row.reduce((sum, p) => sum + p.wide, 0);

  const back = [b, a, c];
  for (const p of [c, b, c]) if (width(back) + p.wide <= BED.long) back.push(p);
  const front = [d, e];
  while (width(front) + (front.length % 2 ? e : d).wide <= BED.long)
    front.push(front.length % 2 ? e : d);

  const place = (row: Plant[], side: "back" | "front") => {
    const gap = (BED.long - width(row)) / row.length;
    let x = gap / 2;
    return row.map((p, i) => {
      const r = p.wide / 2;
      const spot = {
        id: p.id,
        x: x + r,
        y: side === "back" ? r : BED.deep - r,
        r,
        key: `${side}-${i}`,
      };
      x += p.wide + gap;
      return spot;
    });
  };
  return [...place(back, "back"), ...place(front, "front")];
}

export function bill(ids: PlantId[]) {
  const spots = plan(ids);
  const lines = ids.map((id) => {
    const count = spots.filter((s) => s.id === id).length;
    return { id, count, sum: count * plant(id).price };
  });
  return {
    spots,
    lines,
    count: spots.length,
    total: lines.reduce((sum, l) => sum + l.sum, 0),
  };
}

export function money(n: number) {
  return `£${n.toFixed(2)}`;
}

/* Compost */

export const BAG = { litres: 50, price: 7.5, three: 20 };

export function compost(long: number, wide: number, deep: number) {
  const litres = Math.round((long * wide * deep) / 1000);
  const bags = Math.ceil(litres / BAG.litres);
  return { litres, bags, price: bagPrice(bags) };
}

export function bagPrice(bags: number) {
  return Math.floor(bags / 3) * BAG.three + (bags % 3) * BAG.price;
}

/* Tools */

export const TOOLS = [
  { id: "spade", name: "Digging spade", price: 38, note: "Ash handle, steel blade" },
  { id: "fork", name: "Border fork", price: 34, note: "Narrow, for full beds" },
  { id: "rake", name: "Soil rake", price: 26, note: "Fourteen teeth" },
  { id: "hoe", name: "Dutch hoe", price: 24, note: "For weeds, on a dry day" },
  { id: "can", name: "Watering can", price: 22, note: "Nine litres, brass rose" },
  { id: "snips", name: "Secateurs", price: 29, note: "We sharpen them free" },
  { id: "trowel", name: "Hand trowel", price: 9.5, note: "Marked in centimetres" },
  { id: "twine", name: "Garden twine", price: 4.5, note: "Jute, 100 metres" },
] as const;

export type ToolId = (typeof TOOLS)[number]["id"];

/* Delivery */

export const VAN = { price: 9, freeFrom: 120 };

/* The year */

export const YEAR = [
  {
    name: "January",
    jobs: [
      "Prune apples and pears while they are bare. Leave plums for summer.",
      "Wash pots and seed trays in warm soapy water.",
      "Knock heavy snow off hedges before it splays them.",
    ],
  },
  {
    name: "February",
    jobs: [
      "Cut the wispy side shoots of wisteria back to two or three buds.",
      "Stand seed potatoes in egg boxes, somewhere light and cool.",
      "Plant snowdrops while their leaves are still green.",
    ],
  },
  {
    name: "March",
    jobs: [
      "Prune bush roses to a bud that faces outwards.",
      "Spread five centimetres of compost on damp beds. Keep it off the stems.",
      "Give the lawn its first cut, with the blades set high.",
    ],
  },
  {
    name: "April",
    jobs: [
      "Sow poppies and cornflowers where you want them to flower.",
      "Bend climbing rose stems sideways and tie them in. They flower more.",
      "Weed now, while the weeds are small.",
    ],
  },
  {
    name: "May",
    jobs: [
      "Stand young plants outside by day and bring them in at night, for a week or two.",
      "Plant out tomatoes only after your last frost.",
      "Check hedges for nests before you cut anything.",
    ],
  },
  {
    name: "June",
    jobs: [
      "Hoe on a dry morning and leave the weeds to wilt.",
      "Pinch out the side shoots of cordon tomatoes.",
      "Water new plants deeply once or twice a week, not a splash a day.",
    ],
  },
  {
    name: "July",
    jobs: [
      "Prune plum trees on a dry day.",
      "Pick courgettes small. They will not stop.",
      "Water pots in the evening or early morning.",
    ],
  },
  {
    name: "August",
    jobs: [
      "Keep camellias watered. Next spring's buds are forming now.",
      "Save seed from poppies once the heads rattle.",
      "Ask next door to water. Leave the can where they can see it.",
    ],
  },
  {
    name: "September",
    jobs: [
      "Plant daffodils, three times as deep as the bulb is tall.",
      "Sow new lawn while the soil is still warm.",
      "Plant shrubs and perennials now and autumn rain does the watering.",
    ],
  },
  {
    name: "October",
    jobs: [
      "Rake leaves off the lawn and bag them. In two years they are leaf mould.",
      "Push garlic cloves in, pointed end up.",
      "Bring tender pots indoors before the first frost.",
    ],
  },
  {
    name: "November",
    jobs: [
      "Plant tulips. Later than daffodils is right.",
      "Plant bare-root roses and hedging on any day the ground is not frozen.",
      "Lift pots onto feet so the winter rain runs out.",
    ],
  },
  {
    name: "December",
    jobs: [
      "Leave seed heads and hollow stems. Insects sleep in them.",
      "Wrap the outdoor tap, or turn it off and drain it.",
      "Clean the spade, oil the blade, sit down.",
    ],
  },
];

export const PHONE = "01632 960719";
export const PHONE_LINK = "tel:+441632960719";
