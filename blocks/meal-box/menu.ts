// Photos: Unsplash, by Ella Olsson (salmon), Md Shohan Ridoy (garden), mk. s (cod), Ionut Vlad
// (saffron), Frames For Your Heart (caesar) and Jessie Maxwell (clams), cut out on the rim.
export type Dish = {
  id: string;
  name: string;
  src: string;
  alt: string;
  minutes: number;
  contains: string;
  /** pounds on top, for each portion */
  extra: number;
};

export const dishes: Dish[] = [
  {
    id: "salmon",
    name: "Herb salmon on quinoa with broccoli",
    src: "/blocks/meal-box/salmon.webp",
    alt: "Salmon with herbs and almonds on quinoa, with roasted broccoli",
    minutes: 25,
    contains: "Fish, nuts, celery",
    extra: 1.5,
  },
  {
    id: "caesar",
    name: "Chicken caesar, a lot of parmesan",
    src: "/blocks/meal-box/caesar.webp",
    alt: "Salad with grilled chicken, tomatoes, croutons and shaved parmesan",
    minutes: 15,
    contains: "Milk, egg, wheat, fish",
    extra: 0,
  },
  {
    id: "clams",
    name: "Pasta ribbons with clams and tomato",
    src: "/blocks/meal-box/clams.webp",
    alt: "Wide pasta ribbons with clams in tomato sauce, in a blue bowl",
    minutes: 20,
    contains: "Molluscs, wheat, egg, milk",
    extra: 2,
  },
  {
    id: "cod",
    name: "Crisp cod with peas and sweetcorn",
    src: "/blocks/meal-box/cod.webp",
    alt: "Cod, skin side up, on peas, sweetcorn and green beans",
    minutes: 20,
    contains: "Fish",
    extra: 0,
  },
  {
    id: "garden",
    name: "Pomegranate salad with salted curd",
    src: "/blocks/meal-box/garden.webp",
    alt: "Green salad with pomegranate, sweetcorn, cucumber and white curd",
    minutes: 10,
    contains: "Milk",
    extra: 0,
  },
  {
    id: "carrot",
    name: "Saffron carrots, tomatoes and olives",
    src: "/blocks/meal-box/saffron.webp",
    alt: "Carrot strips, tomatoes and black olives on a yellow plate",
    minutes: 25,
    contains: "Celery",
    extra: 0,
  },
];

export const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri"];
export const evenings = [3, 4, 5];
export const DELIVERY = 3.5;

/** Pounds a portion: people down, evenings across. */
export const rates: Record<number, Record<number, number>> = {
  1: { 3: 9.5, 4: 9, 5: 8.5 },
  2: { 3: 8, 4: 7.5, 5: 7 },
  3: { 3: 7.25, 4: 6.9, 5: 6.5 },
  4: { 3: 6.75, 4: 6.4, 5: 6 },
};

export const pounds = (n: number) => `£${n.toFixed(2)}`;

export function bill(people: number, nights: number, picked: Dish[]) {
  const rate = rates[people]?.[nights] ?? 0;
  const portions = people * picked.length;
  const extra = picked.reduce((a, d) => a + d.extra, 0) * people;
  const food = portions * rate;
  return { rate, portions, food, extra, total: picked.length ? food + extra + DELIVERY : 0 };
}
