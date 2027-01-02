export type Letter = {
  id: string;
  when: string;
  title: string;
  drawing: "beans" | "onion" | "pear";
  text: string[];
};

/** Newest first. Two short paragraphs each, so the whole letter stays above the envelope. */
export const LETTERS: Letter[] = [
  {
    id: "beans",
    when: "Last Sunday",
    title: "Beans, overnight",
    drawing: "beans",
    text: [
      "Tonight, tip 250 g of dried butter beans into your biggest bowl and cover them with plenty of cold water. That is all the work Saturday asks of you.",
      "On Sunday, drain them, add fresh water and boil hard for ten minutes. Then turn it right down, drop in half an onion and leave them an hour or more, until one squashes easily. Oil, salt, toast.",
    ],
  },
  {
    id: "onions",
    when: "Two Sundays ago",
    title: "Onions, two hours",
    drawing: "onion",
    text: [
      "Slice six onions, which is more than looks sensible. Butter, a wide pan, the lowest flame you have.",
      "For the first half hour nothing happens. Do not help. Stir when you walk past, add a spoon of water if they catch, and some time in the second hour they turn soft, brown and sweet. Eat them on toast, under an egg, with a sharp cheese.",
    ],
  },
  {
    id: "pears",
    when: "Three Sundays ago",
    title: "Pears in red wine",
    drawing: "pear",
    text: [
      "Peel four firm pears and leave the stalks on, so you have something to hold. Lay them in a small pan with a bottle of red wine, 100 g of sugar and a strip of orange peel.",
      "Low heat, lid half on, about an hour. Turn them when you pass. Lift them out and boil the wine until it coats a spoon. They are better on Monday.",
    ],
  },
];
