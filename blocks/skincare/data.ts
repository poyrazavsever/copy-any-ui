export type Product = {
  id: string;
  name: string;
  size: string;
  price: number;
  step: number;
  minutes: number;
  does: string;
};

/** In the order they go on. */
export const products: readonly Product[] = [
  {
    id: "cleanser",
    name: "Milk cleanser",
    size: "200 ml",
    price: 24,
    step: 1,
    minutes: 2,
    does: "Takes the day off, leaves the skin on.",
  },
  {
    id: "mask",
    name: "Clay mask",
    size: "75 ml",
    price: 28,
    step: 2,
    minutes: 10,
    does: "Green clay and oat. Ten quiet minutes.",
  },
  {
    id: "toner",
    name: "Olive leaf toner",
    size: "150 ml",
    price: 22,
    step: 3,
    minutes: 1,
    does: "Water, olive leaf, nothing that stings.",
  },
  {
    id: "serum",
    name: "Squalane serum",
    size: "30 ml",
    price: 36,
    step: 4,
    minutes: 1,
    does: "Four drops, pressed in with warm palms.",
  },
  {
    id: "cream",
    name: "Night cream",
    size: "60 ml",
    price: 42,
    step: 5,
    minutes: 2,
    does: "Thick, unscented, gone by morning.",
  },
  {
    id: "balm",
    name: "Shea balm",
    size: "40 ml",
    price: 18,
    step: 6,
    minutes: 1,
    does: "For lips, elbows and cold mornings.",
  },
];

export const FRAMES = 20;
