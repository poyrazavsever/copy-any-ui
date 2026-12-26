export type Key = "tomatoes" | "bread" | "stock" | "oil" | "garlic" | "basil" | "eggs" | "salt";
export type Units = "metric" | "cups";
export type Amount = { grams: number; pieces: number; big: string; small?: string };

export const MOST = 8;
export const names: Record<Key, string> = {
  tomatoes: "Tinned tomatoes",
  bread: "Stale country bread",
  stock: "Vegetable stock",
  oil: "Olive oil",
  garlic: "Garlic",
  basil: "Basil",
  eggs: "Eggs",
  salt: "Fine salt",
};
export const keys = Object.keys(names) as Key[];

const marks: Record<number, string> = { 0: "", 0.25: "¼", 0.5: "½", 0.75: "¾" };
/** 2.25 becomes 2¼. */
function parts(v: number) {
  const q = Math.round(v * 4) / 4;
  const whole = Math.floor(q);
  return `${whole || ""}${marks[q - whole]}` || "¼";
}
const plural = (v: number, one: string, many = `${one}s`) => (v <= 1 ? one : many);

/**
 * What a number of guests needs. Weights are whole grams, so the brass can always answer them.
 * Garlic comes in cloves and eggs come whole; everything else follows the guests.
 */
export function amount(key: Key, guests: number, units: Units): Amount {
  const cups = units === "cups";
  switch (key) {
    case "tomatoes": {
      const grams = guests * 200;
      const tins = grams / 400;
      return {
        grams,
        pieces: Math.min(guests, 6),
        big: cups
          ? `${parts(grams / 240)} ${plural(grams / 240, "cup")}`
          : `${grams.toLocaleString("en-US")} g`,
        small: `${parts(tins)} ${plural(tins, "tin")}`,
      };
    }
    case "bread": {
      const grams = guests * 60;
      return {
        grams,
        pieces: Math.ceil(guests / 2),
        big: cups ? `${parts(grams / 40)} cups` : `${grams} g`,
        small: cups ? "torn" : `${Math.round(guests * 1.5)} slices`,
      };
    }
    case "stock": {
      const ml = guests * 125;
      return {
        grams: ml,
        pieces: 1,
        big: cups
          ? `${parts(ml / 240)} ${plural(ml / 240, "cup")}`
          : `${ml.toLocaleString("en-US")} ml`,
      };
    }
    case "oil":
      return {
        grams: guests * 14,
        pieces: 1,
        big: cups ? `${guests} tbsp` : `${guests * 15} ml`,
        small: cups ? undefined : `${guests} tbsp`,
      };
    case "garlic": {
      const n = Math.max(1, Math.round(guests * 0.75));
      return { grams: n * 5, pieces: n, big: `${n} ${plural(n, "clove")}` };
    }
    case "basil":
      return {
        grams: guests * 5,
        pieces: Math.ceil(guests / 2),
        big: cups ? `${parts(guests / 4)} ${plural(guests / 4, "cup")}` : `${guests * 5} g`,
        small: "leaves",
      };
    case "eggs":
      return { grams: guests * 55, pieces: guests, big: `${guests}`, small: "one each" };
    case "salt": {
      const grams = Math.round(guests * 1.5);
      return {
        grams,
        pieces: 1,
        big: cups ? `${parts(guests / 4)} tsp` : `${grams} g`,
        small: cups ? undefined : `${parts(guests / 4)} tsp`,
      };
    }
  }
}

export type Step = { title: string; text: string; timer?: { label: string; minutes: number } };

export function steps(guests: number, units: Units): Step[] {
  const a = (k: Key) => amount(k, guests, units).big;
  const simmer = guests > 5 ? 20 : 15;
  const cloves = amount("garlic", guests, units).pieces;
  return [
    {
      title: "Dry the bread",
      text: `Tear the bread into bites, crust and all. If it is still soft, dry it in the oven at ${units === "cups" ? "325 °F" : "160 °C"}.`,
      timer: { label: "Bread", minutes: 10 },
    },
    {
      title: "Warm the garlic",
      text: `Slice ${cloves === 1 ? "the clove" : `the ${cloves} cloves`} thinly. Let them turn just golden in ${a("oil")} of oil, over a low flame.`,
      timer: { label: "Garlic", minutes: 3 },
    },
    {
      title: "Crush the tomatoes",
      text: `Add the tomatoes, ${a("salt")} of salt and half the basil. Break everything up with a spoon and let it bubble.`,
      timer: { label: "Tomatoes", minutes: simmer },
    },
    {
      title: "Let the bread drink",
      text: `Pour in ${a("stock")} of hot stock. Stir in the bread, put the lid on and turn the heat right down.`,
      timer: { label: "Soup", minutes: 10 },
    },
    {
      title: guests === 1 ? "Tuck in the egg" : "Tuck in the eggs",
      text: `Stir until it is thick. Press ${guests === 1 ? "a hollow" : `${guests} hollows`} into the soup, crack an egg into each, and cover until the whites are firm.`,
      timer: { label: guests === 1 ? "Egg" : "Eggs", minutes: 6 },
    },
    {
      title: "Finish it",
      text: "Tear the rest of the basil over the pot. A last thread of oil, and carry it to the table.",
    },
  ];
}
