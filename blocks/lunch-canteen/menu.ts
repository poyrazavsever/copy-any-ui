export type Kind = "soup" | "main" | "veg";

export const ALLERGENS = ["Gluten", "Milk", "Egg", "Fish", "Celery", "Mustard", "Nuts"] as const;
export type Allergen = (typeof ALLERGENS)[number];

export type Dish = { name: string; with: string; has: Allergen[] };
export type Day = { name: string; date: string; dishes: Record<Kind, Dish> };

export const KINDS: { id: Kind; label: string; pence: number }[] = [
  { id: "soup", label: "Soup", pence: 450 },
  { id: "main", label: "Main", pence: 950 },
  { id: "veg", label: "Vegetarian", pence: 850 },
];

/** Index of the day that is open when the page loads. Connect it to your own calendar. */
export const TODAY = 0;

export const WEEK: Day[] = [
  {
    name: "Monday",
    date: "11 January",
    dishes: {
      soup: {
        name: "Red lentil soup",
        with: "Lemon, chilli oil, bread",
        has: ["Gluten", "Celery"],
      },
      main: {
        name: "Lentils and smoked sausage",
        with: "Bay leaf, mustard, parsley",
        has: ["Celery", "Mustard"],
      },
      veg: { name: "Lentils, carrots, feta", with: "Carrots roasted whole", has: ["Milk"] },
    },
  },
  {
    name: "Tuesday",
    date: "12 January",
    dishes: {
      soup: { name: "Tomato and rice soup", with: "Basil, olive oil", has: ["Celery"] },
      main: {
        name: "Meatballs, mash and peas",
        with: "Beef and pork, brown gravy",
        has: ["Gluten", "Milk", "Egg"],
      },
      veg: { name: "Stuffed red peppers", with: "Rice, walnuts, raisins", has: ["Nuts"] },
    },
  },
  {
    name: "Wednesday",
    date: "13 January",
    dishes: {
      soup: { name: "Pea and mint soup", with: "A spoon of yoghurt", has: ["Milk", "Celery"] },
      main: {
        name: "Chicken schnitzel",
        with: "Potato salad, lemon",
        has: ["Gluten", "Egg", "Mustard"],
      },
      veg: {
        name: "Spinach filo pies",
        with: "Tomato and cucumber",
        has: ["Gluten", "Milk", "Egg"],
      },
    },
  },
  {
    name: "Thursday",
    date: "14 January",
    dishes: {
      soup: { name: "Leek and potato soup", with: "Cream, chives", has: ["Milk", "Celery"] },
      main: {
        name: "Goulash and dumplings",
        with: "Beef shin, sweet paprika",
        has: ["Gluten", "Milk", "Egg", "Celery"],
      },
      veg: { name: "Chickpea curry", with: "Rice, mustard seeds", has: ["Mustard"] },
    },
  },
  {
    name: "Friday",
    date: "15 January",
    dishes: {
      soup: { name: "Carrot and ginger soup", with: "Coconut, pumpkin seeds", has: ["Celery"] },
      main: { name: "Baked hake", with: "Potatoes, green beans", has: ["Fish"] },
      veg: {
        name: "Courgette fritters",
        with: "Yoghurt, dill, lemon",
        has: ["Gluten", "Milk", "Egg"],
      },
    },
  },
];

export const NEXT_WEEK: { name: string; date: string; dishes: Record<Kind, string> }[] = [
  {
    name: "Monday",
    date: "18 January",
    dishes: {
      soup: "Brown lentil soup, cumin",
      main: "Lentils, bacon and leeks",
      veg: "Lentil cottage pie",
    },
  },
  {
    name: "Tuesday",
    date: "19 January",
    dishes: {
      soup: "Beetroot soup, dill",
      main: "Chicken and leek pie",
      veg: "Macaroni and cauliflower",
    },
  },
  {
    name: "Wednesday",
    date: "20 January",
    dishes: {
      soup: "Chicken noodle soup",
      main: "Lamb kofte, bulgur",
      veg: "Aubergine and tomato bake",
    },
  },
  {
    name: "Thursday",
    date: "21 January",
    dishes: {
      soup: "Celeriac and apple soup",
      main: "Beef and barley stew",
      veg: "Mushroom stroganoff, rice",
    },
  },
  {
    name: "Friday",
    date: "22 January",
    dishes: {
      soup: "Sweetcorn chowder",
      main: "Fishcakes and peas",
      veg: "Potato omelette, salad",
    },
  },
];

/** The bike leaves at 11:30. `minutes` counts from then. */
export const RIDE = 45;
export const STOPS = [
  { street: "Drill Hall", time: "11:38", minutes: 8 },
  { street: "Rope Walk", time: "11:46", minutes: 16 },
  { street: "Canal Offices", time: "11:55", minutes: 25 },
  { street: "Glass Yard", time: "12:04", minutes: 34 },
  { street: "Hospital Gate", time: "12:15", minutes: 45 },
];

export const VOUCHER = 400;
export const DELIVERY = 180;
export const FREE_FROM = 4;
export const PHONE = "01632 960874";
export const PHONE_HREF = "tel:+441632960874";

export type Pick = Kind | "out";
export type Person = { id: string; name: string; pick: Pick; voucher: boolean };

export const priceOf = (pick: Pick) => KINDS.find((k) => k.id === pick)?.pence ?? 0;

/** Every sum on the order, in pence. The delivery fee divides evenly by one, two and three. */
export function bill(people: Person[]) {
  const eating = people.filter((p) => p.pick !== "out");
  const delivery = eating.length === 0 || eating.length >= FREE_FROM ? 0 : DELIVERY;
  const share = eating.length ? delivery / eating.length : 0;
  const shares = eating.map((p) => ({
    id: p.id,
    name: p.name,
    pence: priceOf(p.pick) + share - (p.voucher ? VOUCHER : 0),
  }));
  const vouchers = eating.filter((p) => p.voucher).length;
  const plates = eating.reduce((sum, p) => sum + priceOf(p.pick), 0);
  return {
    count: eating.length,
    delivery,
    shares,
    vouchers,
    total: plates + delivery - vouchers * VOUCHER,
  };
}

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
