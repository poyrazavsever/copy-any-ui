import type { ArtId } from "./goods";

export type AnimalId = "dog" | "cat" | "rabbit" | "budgie" | "fish";

/** One value for every age or size, or a value for each of them. */
type Per<T> = T | readonly T[];

export type Item = { id: string; name: Per<string>; why: Per<string>; price: Per<number> };
export type MustItem = Item & { art: Per<ArtId> };

export type Animal = {
  id: AnimalId;
  name: string;
  choice: string;
  variants: readonly { label: string; phrase: string }[];
  /** Exactly six: they are also what stands on the shelf, in this order. */
  must: readonly MustItem[];
  nice: readonly Item[];
  not: readonly { name: Per<string>; why: Per<string> }[];
  note: string;
};

export function pick<T extends string | number>(value: Per<T>, variant: number): T {
  return typeof value === "object" ? value[Math.min(variant, value.length - 1)] : value;
}

/** Prices are kept in pence so sums stay exact. */
export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

export const ANIMALS: readonly Animal[] = [
  {
    id: "dog",
    name: "Dog",
    choice: "Grown-up size",
    variants: [
      { label: "Under 10 kg", phrase: "a small dog" },
      { label: "10 to 25 kg", phrase: "a medium dog" },
      { label: "Over 25 kg", phrase: "a large dog" },
    ],
    must: [
      {
        id: "bed",
        art: "bed",
        name: ["Bed, 60 cm", "Bed, 80 cm", "Bed, 110 cm"],
        why: "Long enough to lie stretched out. The cover washes at 40.",
        price: [2800, 4200, 5800],
      },
      {
        id: "bowls",
        art: "bowl",
        name: "Two steel bowls",
        why: "One for food, one for water. Steel does not hold smells.",
        price: [900, 1200, 1500],
      },
      {
        id: "food",
        art: "bag",
        name: ["Complete dry food, 2.5 kg", "Complete dry food, 6 kg", "Complete dry food, 12 kg"],
        why: "Complete means nothing has to be added.",
        price: [1350, 2700, 4400],
      },
      {
        id: "collar",
        art: "collar",
        name: "Collar with engraved tag",
        why: "In public, the law asks for your name and address on it.",
        price: [1200, 1400, 1600],
      },
      {
        id: "lead",
        art: "lead",
        name: "Flat lead, 1.8 m",
        why: "Easier on your hands than cord.",
        price: [1100, 1200, 1400],
      },
      {
        id: "bags",
        art: "rolls",
        name: "Poo bags, 120",
        why: "Two walks a day, about a month.",
        price: 450,
      },
    ],
    nice: [
      {
        id: "chew",
        name: "Rubber chew",
        why: "For the hour you are out.",
        price: [600, 800, 1100],
      },
      { id: "brush", name: "Coat brush", why: "Once a week is plenty for most.", price: 900 },
      {
        id: "harness",
        name: "Car harness",
        why: "Moves up to a must if you drive together.",
        price: [1900, 2200, 2600],
      },
    ],
    not: [
      { name: "Weekly shampoo", why: "Plain water takes off most mud." },
      { name: "Grain-free food", why: "Only if your vet has a reason for it." },
      { name: "Dog perfume", why: "Your dog would rather smell of dog." },
    ],
    note: "A puppy eats and sleeps differently. Come to the advice hour first, before you buy.",
  },
  {
    id: "cat",
    name: "Cat",
    choice: "Age",
    variants: [
      { label: "Under 1 year", phrase: "a kitten" },
      { label: "1 to 10 years", phrase: "a grown cat" },
      { label: "11 and over", phrase: "an older cat" },
    ],
    must: [
      {
        id: "post",
        art: "post",
        name: ["Scratching post, 60 cm", "Scratching post, 90 cm", "Scratching post, 90 cm"],
        why: "Steady, and tall enough for a full stretch.",
        price: [2400, 3400, 3400],
      },
      {
        id: "food",
        art: "bag",
        name: ["Kitten dry food, 2 kg", "Adult dry food, 2 kg", "Senior dry food, 2 kg"],
        why: "Complete food, matched to the age.",
        price: [1750, 1650, 1800],
      },
      {
        id: "carrier",
        art: "carrier",
        name: "Carrier, opens at the top",
        why: "Leave it out at home and it stops being scary.",
        price: 2900,
      },
      {
        id: "litter",
        art: "litter",
        name: "Plain litter, 10 l",
        why: "Fine and unscented. Most cats prefer it.",
        price: 850,
      },
      {
        id: "tray",
        art: "tray",
        name: ["Litter tray, low", "Litter tray, large", "Litter tray, low entry"],
        why: "One for each cat and one spare is the usual rule.",
        price: [900, 1300, 1500],
      },
      {
        id: "bowls",
        art: "bowl",
        name: "Two wide bowls",
        why: "Put the water well away from the food.",
        price: 1000,
      },
    ],
    nice: [
      { id: "rod", name: "Feather rod", why: "Ten minutes of hunting, twice a day.", price: 550 },
      { id: "brush", name: "Soft brush", why: "A must for long hair.", price: 850 },
      {
        id: "shelf",
        name: ["Window shelf", "Window shelf", "Steps to the sofa"],
        why: [
          "Cats like to look down on things.",
          "Cats like to look down on things.",
          "Kind to stiff joints.",
        ],
        price: [2600, 2600, 3200],
      },
    ],
    not: [
      { name: "Milk", why: "Many cats cannot digest it. Water is right." },
      { name: "Scented litter", why: "Nice for you, too strong for a cat." },
      { name: "A bell collar indoors", why: "There is nobody to warn." },
    ],
    note: "Lilies are very poisonous to cats. Keep them out of the house, pollen included.",
  },
  {
    id: "rabbit",
    name: "Rabbit",
    choice: "Age",
    variants: [
      { label: "Under 6 months", phrase: "a young rabbit" },
      { label: "Grown up", phrase: "a grown rabbit" },
    ],
    must: [
      {
        id: "pen",
        art: "pen",
        name: "Shelter with a run, 3 m",
        why: "Room for a few hops in a row and to stand up tall.",
        price: 14900,
      },
      {
        id: "hay",
        art: "hay",
        name: "Meadow hay, 4 kg",
        why: "Most of what a rabbit eats, day and night.",
        price: 1200,
      },
      {
        id: "hide",
        art: "hide",
        name: "Wooden hide, two exits",
        why: "Two doors, so nobody gets cornered.",
        price: 1800,
      },
      {
        id: "bowl",
        art: "bowl",
        name: "Heavy water bowl",
        why: "Most drink more easily from a bowl than a bottle.",
        price: 700,
      },
      {
        id: "food",
        art: "bag",
        name: ["Junior pellets, 2 kg", "Adult pellets, 2 kg"],
        why: "A small daily portion, next to the hay.",
        price: [1050, 950],
      },
      {
        id: "tray",
        art: "tray",
        name: "Litter tray, wide",
        why: "Fill it with hay and they soon learn.",
        price: 900,
      },
    ],
    nice: [
      { id: "ball", name: "Willow ball", why: "To throw about, then eat.", price: 350 },
      { id: "brush", name: "Soft brush", why: "Useful when they moult.", price: 850 },
      { id: "dig", name: "Digging box", why: "Saves the lawn, a little.", price: 1600 },
    ],
    not: [
      { name: "Muesli mix", why: "They pick out the sweet bits. Bad for teeth and gut." },
      { name: "A salt lick", why: "Hay and pellets already cover it." },
      { name: "A hutch on its own", why: "Too small to live in without a run." },
    ],
    note: "Rabbits need another rabbit. Plan for two, and ask your vet about yearly vaccinations.",
  },
  {
    id: "budgie",
    name: "Budgie",
    choice: "How many",
    variants: [
      { label: "A pair", phrase: "a pair of budgies" },
      { label: "Four", phrase: "four budgies" },
    ],
    must: [
      {
        id: "cage",
        art: "cage",
        name: ["Wide cage, 100 cm", "Wide cage, 150 cm"],
        why: "Budgies fly sideways, so width beats height.",
        price: [9500, 16500],
      },
      {
        id: "perch",
        art: "perches",
        name: ["Wood perches, set of 3", "Wood perches, set of 6"],
        why: "Different thicknesses keep feet healthy.",
        price: [1100, 2000],
      },
      {
        id: "box",
        art: "carrier",
        name: "Small travel box",
        why: "For the vet, and for moving day.",
        price: 1600,
      },
      {
        id: "food",
        art: "bag",
        name: "Seed and pellet mix, 1 kg",
        why: "Add fresh greens every day.",
        price: 680,
      },
      {
        id: "cuttle",
        art: "cuttle",
        name: "Cuttlefish bone",
        why: "Calcium, and something to work at.",
        price: 220,
      },
      {
        id: "bowls",
        art: "bowl",
        name: ["Two hanging pots", "Four hanging pots"],
        why: "Hang them clear of the perches so they stay clean.",
        price: [600, 1200],
      },
    ],
    nice: [
      { id: "bath", name: "Shallow bath", why: "Most love it. Some will only look.", price: 750 },
      { id: "forage", name: "Foraging ball", why: "Makes breakfast last longer.", price: 480 },
      { id: "swing", name: "Swing", why: "Hang it away from the food.", price: 520 },
    ],
    not: [
      { name: "A mirror", why: "Another budgie is the better company." },
      { name: "Sandpaper perches", why: "Rough on the feet and no help with claws." },
      { name: "A round cage", why: "No room to fly and no corner to rest in." },
    ],
    note: "Fumes from overheated non-stick pans can kill birds. Keep the cage far from the kitchen.",
  },
  {
    id: "fish",
    name: "Fish",
    choice: "Kind",
    variants: [
      { label: "Small tropical", phrase: "small tropical fish" },
      { label: "Fancy goldfish", phrase: "fancy goldfish" },
    ],
    must: [
      {
        id: "tank",
        art: "tank",
        name: ["Tank with lid, 60 l", "Tank with lid, 180 l"],
        why: "More water stays steadier. Bigger is easier.",
        price: [8900, 21900],
      },
      {
        id: "filter",
        art: "filter",
        name: ["Filter for 60 l", "Filter for 180 l"],
        why: "It runs day and night, and houses useful bacteria.",
        price: [2400, 5600],
      },
      {
        id: "heat",
        art: ["heater", "thermometer"],
        name: ["Heater, 50 W", "Thermometer"],
        why: ["Holds the water at about 25 degrees.", "They like it cool. Just keep an eye on it."],
        price: [1900, 450],
      },
      {
        id: "food",
        art: "tub",
        name: ["Fine flakes, 50 g", "Sinking pellets, 50 g"],
        why: "A small tub, because it goes stale once opened.",
        price: [480, 520],
      },
      {
        id: "test",
        art: "test",
        name: "Water test kit",
        why: "Tells you when the tank is ready for fish.",
        price: 1850,
      },
      {
        id: "water",
        art: "bottle",
        name: "Water conditioner, 250 ml",
        why: "Takes the chlorine out of tap water.",
        price: 620,
      },
    ],
    nice: [
      { id: "plants", name: "Three live plants", why: "Cover for shy fish.", price: 1050 },
      { id: "siphon", name: "Gravel siphon", why: "Or borrow ours for a weekend.", price: 900 },
      { id: "cave", name: "Clay cave", why: "No sharp edges, no paint.", price: 650 },
    ],
    not: [
      { name: "A fish bowl", why: "Too small, and hard to filter." },
      { name: "Algae remover", why: "Shorten the light first. It is free." },
      {
        name: ["A bubbling treasure chest", "A heater"],
        why: ["The filter already moves the water.", "Goldfish do not need one in a normal room."],
      },
    ],
    note: "Run the tank for a few weeks before the first fish. We test your water for free.",
  },
];

export const animalOf = (id: AnimalId) => ANIMALS.find((a) => a.id === id) ?? ANIMALS[0];

/* Food. All figures are cautious ranges for healthy adults. */

export type Ration = {
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  start: number;
  /** Grams in one pack of the food on the list. */
  pack: number;
  packs: string;
  digits: number;
  also: string;
};

export function rationOf(animal: AnimalId, variant: number): Ration {
  switch (animal) {
    case "dog": {
      const [min, max, start, pack] = [
        [2, 10, 7, 2500],
        [10, 25, 18, 6000],
        [25, 60, 30, 12000],
      ][variant];
      const step = variant === 0 ? 0.5 : 1;
      return {
        ...{
          label: "My dog weighs",
          unit: "kg",
          min,
          max,
          step,
          start,
          pack,
          packs: "bag",
          digits: 0,
        },
        also: "Split over two meals. Treats count too, so take them off the total.",
      };
    }
    case "cat":
      return {
        ...{ label: "My cat weighs", unit: "kg", min: 2.5, max: 8, step: 0.5, start: 4 },
        ...{ pack: 2000, packs: "bag", digits: 0 },
        also:
          variant === 0
            ? "This is for grown cats. A kitten needs more for its weight: follow the table on the bag."
            : "Several small meals suit a cat better than one big one.",
      };
    case "rabbit":
      return {
        ...{ label: "My rabbit weighs", unit: "kg", min: 1, max: 6, step: 0.5, start: 2.5 },
        ...{ pack: 2000, packs: "bag", digits: 0 },
        also:
          variant === 0
            ? "Pellets for grown rabbits. Young ones are still growing, so ask us or your vet. Hay is never limited."
            : "That is pellets only. Hay is never limited, and fresh greens come every day.",
      };
    case "budgie":
      return {
        ...{ label: "Budgies at home", unit: "", min: 2, max: 8, step: 1 },
        ...{ start: variant === 0 ? 2 : 4, pack: 1000, packs: "bag", digits: 0 },
        also: "Blow off the empty husks before you decide the pot is still full.",
      };
    default:
      return {
        ...{ label: "Fish in the tank", unit: "", min: 1, max: variant === 0 ? 12 : 3, step: 1 },
        ...{ start: variant === 0 ? 8 : 2, pack: 50, packs: "tub", digits: 2 },
        also: "In practice: what they clear in about two minutes. Take the rest out.",
      };
  }
}

const round = (value: number, to: number) => Math.round(value / to) * to;

/** Grams a day, from and to. */
export function gramsADay(animal: AnimalId, variant: number, n: number): [number, number] {
  switch (animal) {
    case "dog": {
      // 95 to 110 kcal for each kg of metabolic weight, food at 3.6 kcal a gram
      const m = n ** 0.75 / 3.6;
      return [round(m * 95, 5), round(m * 110, 5)];
    }
    case "cat": {
      // 75 to 100 kcal, food at 3.7 kcal a gram
      const m = n ** 0.67 / 3.7;
      return [round(m * 75, 5), round(m * 100, 5)];
    }
    case "rabbit":
      return [round(n * 15, 5), round(n * 25, 5)];
    case "budgie":
      return [n * 5, n * 8];
    default:
      return variant === 0 ? [n * 0.005, n * 0.01] : [n * 0.15, n * 0.3];
  }
}

export type Refill = { days: number; every: number; packs: number };

/** How long one pack lasts, and the rhythm that follows from it (never longer than six months). */
export function refillOf(animal: AnimalId, variant: number, n: number): Refill {
  const [low, high] = gramsADay(animal, variant, n);
  const { pack } = rationOf(animal, variant);
  const mid = (low + high) / 2;
  const days = Math.floor(pack / mid);
  const every = Math.min(6, Math.max(1, Math.floor(days / 30)));
  return { days, every, packs: days >= 28 ? 1 : Math.ceil((mid * 30) / pack - 0.05) };
}

/** The other thing that runs out. */
export const EXTRA: Record<AnimalId, string> = {
  dog: "bags",
  cat: "litter",
  rabbit: "hay",
  budgie: "cuttle",
  fish: "water",
};

export const PHONE = "01632 960 792";
export const SHELTER_PHONE = "01632 960 793";
export const VAN = 350;
export const VAN_FREE = 4000;
