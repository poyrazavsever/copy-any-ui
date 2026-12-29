/** Everything on the shelves and every street we ring. Money is in pence. */

export type Product = {
  id: string;
  brand: string;
  name: string;
  size: string;
  price: number;
  /** How many stand on the shelf tonight. */
  stock: number;
};

export type Shelf = { id: string; name: string; products: Product[] };

const p = (
  id: string,
  brand: string,
  name: string,
  size: string,
  price: number,
  stock: number,
): Product => ({ id, brand, name, size, price, stock });

export const SHELVES: Shelf[] = [
  {
    id: "breakfast",
    name: "Breakfast",
    products: [
      p("milk", "Dapple", "Whole milk", "2 pints", 130, 9),
      p("bread", "Loafer", "White sliced", "800 g", 135, 6),
      p("eggs", "Hob & Hen", "Free range eggs", "six", 195, 7),
      p("flakes", "Tumble", "Corn flakes", "500 g", 220, 5),
      p("butter", "Pat", "Salted butter", "250 g", 225, 8),
      p("jam", "Plumley", "Strawberry jam", "340 g", 210, 4),
      p("tea", "Tuppence", "Tea bags", "80", 240, 7),
      p("coffee", "Grumble", "Ground coffee", "227 g", 360, 4),
    ],
  },
  {
    id: "drinks",
    name: "Cold drinks",
    products: [
      p("cola", "Magpie", "Cola", "330 ml", 95, 9),
      p("lemonade", "Fizzwick", "Lemonade", "330 ml", 95, 9),
      p("orange", "Squint", "Orange juice", "1 litre", 190, 5),
      p("water", "Pebble", "Still water", "750 ml", 80, 9),
      p("apple", "Windfall", "Cloudy apple", "500 ml", 175, 6),
      p("icedtea", "Moss", "Iced green tea", "500 ml", 140, 6),
      p("icedcoffee", "Night Bus", "Iced coffee", "250 ml", 165, 8),
      p("ginger", "Hot Foot", "Ginger beer", "330 ml", 120, 3),
    ],
  },
  {
    id: "household",
    name: "Household",
    products: [
      p("loo", "Cumulus", "Toilet roll", "4 rolls", 260, 6),
      p("washing", "Lather", "Washing-up liquid", "500 ml", 125, 7),
      p("sponges", "Scuff", "Sponges", "pack of 4", 110, 5),
      p("laundry", "Monday", "Laundry liquid", "1 litre", 450, 4),
      p("bags", "Tuck", "Bin bags, 30 litre", "roll of 20", 180, 6),
      p("batteries", "Perk", "AA batteries", "pack of 4", 320, 5),
      p("bulb", "Glim", "LED bulb, E27", "60 W equal", 295, 4),
      p("matches", "Flicker", "Safety matches", "3 boxes", 90, 8),
    ],
  },
  {
    id: "snacks",
    name: "Snacks",
    products: [
      p("crisps", "Tatter", "Salted crisps", "150 g", 160, 8),
      p("vinegar", "Sharp", "Salt and vinegar", "150 g", 160, 6),
      p("chocolate", "Dusk", "Dark chocolate", "100 g", 185, 7),
      p("biscuits", "Dunk", "Ginger biscuits", "250 g", 115, 6),
      p("popcorn", "Ruckus", "Sweet popcorn", "110 g", 140, 5),
      p("peanuts", "Shelly", "Salted peanuts", "200 g", 150, 6),
      p("sweets", "Jumble", "Fruit jellies", "160 g", 125, 7),
      p("crackers", "Snap", "Oat crackers", "200 g", 170, 2),
    ],
  },
];

export const PRODUCTS = SHELVES.flatMap((shelf) => shelf.products);
export const byId = Object.fromEntries(PRODUCTS.map((x) => [x.id, x])) as Record<string, Product>;

export const USUAL = ["milk", "bread", "eggs", "butter", "tea", "loo", "crisps"];

export const MINIMUM = 800;

export type Zone = { id: string; name: string; fee: number; minutes: number; streets: string[] };

export const ZONES: Zone[] = [
  {
    id: "block",
    name: "On the block",
    fee: 100,
    minutes: 10,
    streets: ["Button Yard", "Larch Road", "Pipkin Street", "Quarter Row", "Vesper Street"],
  },
  {
    id: "corner",
    name: "Round the corner",
    fee: 175,
    minutes: 15,
    streets: [
      "Alder Walk",
      "Copperfold",
      "Fennel Street",
      "Hopscotch Hill",
      "Linnet Road",
      "Mill Stile",
      "Tansy Street",
    ],
  },
  {
    id: "canal",
    name: "Over the canal",
    fee: 250,
    minutes: 20,
    streets: [
      "Bell Meadow",
      "Drover Road",
      "Foundry Steps",
      "Saltcellar Lane",
      "Towpath Cottages",
      "Weir Gardens",
    ],
  },
];

export const zoneOf = (street: string) => ZONES.find((zone) => zone.streets.includes(street));

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
