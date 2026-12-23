// Photos, all from Unsplash. Hero layers: photo-1625813506062-0aeb1d7a094b, cut apart.
// House: 1568901346375-23c9450c58cd. Bacon: 1595531172949-30922c28a240.
// Triple: 1572802419224-296b0aeee0d9. Basket: 1676566399758-51b0d3927d48.
// Loaded: 1700835880456-2e5519fa54d6. Salted: 1792409446389-9010a01a9379.
// Lemonade: 1676159434854-2f7f860a18cd. Strawberry: 1611928237590-087afc90c6fd.
// Chocolate: 1577805947697-89e18249d767. Buns: 1588861472194-6883d8b5e552.
// Bag: 1695245503558-5cdb37f49092. Fries: 1615485290836-4ebcebf44aaf.

export type Group = "Burgers" | "Sides" | "Drinks";
export type Item = { id: string; name: string; price: number; text: string; group: Group };

export const groups: Group[] = ["Burgers", "Sides", "Drinks"];

export const items: Item[] = [
  {
    id: "house",
    name: "The Lowboy",
    price: 11,
    text: "Two smashed patties, American cheese, pickles, raw onion, pink sauce.",
    group: "Burgers",
  },
  {
    id: "bacon",
    name: "Bacon Double",
    price: 13,
    text: "Hickory bacon cooked flat, two cheeses, lettuce, black pepper mayo.",
    group: "Burgers",
  },
  {
    id: "triple",
    name: "Night Shift",
    price: 14.5,
    text: "Three patties, onions fried in the drippings, hot mustard, seeded bun.",
    group: "Burgers",
  },
  {
    id: "basket",
    name: "Basket of Fries",
    price: 4.5,
    text: "Skin off, fried twice, with a pot of smoked ketchup.",
    group: "Sides",
  },
  {
    id: "loaded",
    name: "Chili Cheese Fries",
    price: 8,
    text: "Beef chili from the trim, cheese sauce, a fistful of scallion.",
    group: "Sides",
  },
  {
    id: "salted",
    name: "Fat Chips",
    price: 5,
    text: "Cut thick, cooked in beef fat, malt vinegar on the side.",
    group: "Sides",
  },
  {
    id: "lemonade",
    name: "Sharp Lemonade",
    price: 4,
    text: "Six lemons to the jug, not much sugar, lots of ice.",
    group: "Drinks",
  },
  {
    id: "strawberry",
    name: "Strawberry Shake",
    price: 6.5,
    text: "Vanilla ice cream, frozen berries, whipped cream.",
    group: "Drinks",
  },
  {
    id: "chocolate",
    name: "Chocolate Malt",
    price: 6.5,
    text: "Dark cocoa and malt powder. You will need the spoon.",
    group: "Drinks",
  },
];

export const combo: Item = {
  id: "combo",
  name: "Lunch bag",
  price: 15,
  text: "A Lowboy, fries and a lemonade.",
  group: "Burgers",
};

export const money = (n: number) => `$${n % 1 ? n.toFixed(2) : n}`;
