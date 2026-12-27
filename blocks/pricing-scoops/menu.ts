/* The whole offer. Prices are pounds a month; a year costs ten months. */

export type Extra = {
  id: string;
  name: string;
  about: string;
  /** How it reads in a sentence. */
  said: string;
  price: number;
  picture: string;
  /** Which way it pulls the cone, and how much. */
  pull: number;
};

export const BASE = {
  id: "site",
  name: "The site",
  about: "Five pages, hosting, a domain",
  price: 9,
  picture: "/blocks/pricing-scoops/cream.webp",
};

export const extras: Extra[] = [
  {
    id: "shop",
    name: "Shop",
    about: "Fifty products, no cut of your sales",
    said: "a shop",
    price: 12,
    picture: "/blocks/pricing-scoops/raspberry.webp",
    pull: 1,
  },
  {
    id: "members",
    name: "Members",
    about: "Pages that need a login",
    said: "a members area",
    price: 8,
    picture: "/blocks/pricing-scoops/blackcurrant.webp",
    pull: -0.75,
  },
  {
    id: "bookings",
    name: "Bookings",
    about: "A calendar your clients fill in",
    said: "bookings",
    price: 7,
    picture: "/blocks/pricing-scoops/blueberry.webp",
    pull: -0.65,
  },
  {
    id: "newsletter",
    name: "Newsletter",
    about: "2,000 emails a month",
    said: "a newsletter",
    price: 5,
    picture: "/blocks/pricing-scoops/apricot.webp",
    pull: 0.5,
  },
  {
    id: "language",
    name: "Second language",
    about: "Every page twice, one address",
    said: "a second language",
    price: 4,
    picture: "/blocks/pricing-scoops/stracciatella.webp",
    pull: -0.4,
  },
  {
    id: "numbers",
    name: "Visitor numbers",
    about: "Counted without cookies",
    said: "visitor numbers",
    price: 3,
    picture: "/blocks/pricing-scoops/cherry.webp",
    pull: 0.35,
  },
];

export const cones = [
  { id: "poster", name: "The poster", about: "Be found, see who came", picks: ["numbers"] },
  {
    id: "practice",
    name: "The practice",
    about: "Fill the diary, keep in touch",
    picks: ["bookings", "newsletter", "numbers"],
  },
  {
    id: "corner",
    name: "The corner shop",
    about: "Sell here and abroad",
    picks: ["shop", "newsletter", "language"],
  },
];

const byId = new Map(extras.map((e) => [e.id, e]));
export const extra = (id: string) => byId.get(id) as Extra;

export const MONTHS_PAID = 10;
export const monthly = (picks: string[]) =>
  picks.reduce((sum, id) => sum + extra(id).price, BASE.price);
export const cost = (month: number, yearly: boolean) => (yearly ? month * MONTHS_PAID : month);

/** The order in words, in the order of the menu. */
export function sentence(picks: string[]) {
  const parts = extras.filter((e) => picks.includes(e.id)).map((e) => e.said);
  if (!parts.length) return "A five page site, nothing on top.";
  const last = parts.pop();
  return `A five page site with ${parts.length ? `${parts.join(", ")} and ${last}` : last}.`;
}

/** Which ready cone this is, whatever order it was stacked in. */
export const coneOf = (picks: string[]) =>
  cones.find((c) => c.picks.length === picks.length && c.picks.every((p) => picks.includes(p)))?.id;
