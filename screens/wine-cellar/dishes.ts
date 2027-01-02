type Fit = { wine: string; why: string };
export type Dish = { name: string; fits: Fit[] };

/** Best match first. The page shows the first three that are still in the rack and old enough. */
export const DISHES: Dish[] = [
  {
    name: "Roast chicken",
    fits: [
      {
        wine: "vauclerin",
        why: "A light red. It lets the crisp skin and the juices do the talking.",
      },
      { wine: "lisaube", why: "Fresh, with a little honey. Lovely if there is lemon in the pan." },
      { wine: "ameline", why: "Dry and clean, so a buttery gravy doesn't feel heavy." },
    ],
  },
  {
    name: "Beef stew",
    fits: [
      { wine: "sarmiel", why: "Soft after eleven years, with enough body for slow-cooked beef." },
      { wine: "verdolane", why: "Dark and peppery. It likes bay leaf, bacon and black pepper." },
      { wine: "tervino", why: "Firm and dry. The fat in the stew smooths its edges." },
    ],
  },
  {
    name: "Grilled fish",
    fits: [
      { wine: "thalavros", why: "Salty and sharp, like a squeeze of lemon over the grill." },
      { wine: "ameline", why: "Lean and stony. Right for white fish with little on it." },
      { wine: "coraille", why: "A full rosé that can take smoke, garlic and tomato." },
      { wine: "silberhang", why: "Bright and a touch sweet. Good when the fish is spicy." },
    ],
  },
  {
    name: "Mushroom risotto",
    fits: [
      { wine: "tervino", why: "It smells of dry leaves and earth, and so do the mushrooms." },
      { wine: "vauclerin", why: "Gentle enough for the rice, earthy enough for the mushrooms." },
      { wine: "lisaube", why: "Round like the risotto, but fresh enough to lift the butter." },
      { wine: "ameline", why: "Its sharpness cuts through the cheese stirred in at the end." },
    ],
  },
  {
    name: "Hard cheese",
    fits: [
      { wine: "silberhang", why: "A little sweetness against the salt. The easiest match here." },
      { wine: "sarmiel", why: "Mellow and nutty by now, much like an aged cheese." },
      { wine: "lisaube", why: "Honey and apple, the things you would put on the board anyway." },
      { wine: "tervino", why: "Strong and dry. Choose it for the oldest piece you have." },
    ],
  },
];
