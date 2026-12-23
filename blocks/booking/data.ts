/**
 * Fixed months, so the block renders the same on the server, in the browser and in a year.
 * `lead` is how many weekday cells sit before the 1st with weeks starting on Monday.
 */
export const months = [
  { name: "September", short: "Sep", days: 30, lead: 2 },
  { name: "October", short: "Oct", days: 31, lead: 4 },
  { name: "November", short: "Nov", days: 30, lead: 0 },
];
export const year = 2027;
export const WEEKS = 5;

/** Every day is a single running number: 0 is September 1st. */
export const starts = months.map((_, i) => months.slice(0, i).reduce((sum, m) => sum + m.days, 0));
export const total = months.reduce((sum, m) => sum + m.days, 0);
export const monthOf = (day: number) => (day >= starts[2] ? 2 : day >= starts[1] ? 1 : 0);
export const label = (day: number) => {
  const m = monthOf(day);
  return `${day - starts[m] + 1} ${months[m].short}`;
};
export const longLabel = (day: number) => {
  const m = monthOf(day);
  return `${day - starts[m] + 1} ${months[m].name} ${year}`;
};

// Photos: Unsplash, by Clay Banks (stove, kitchen) and shche_ team (wicker).
export const stays = [
  {
    id: "stove",
    name: "Stove House",
    kind: "House",
    beds: 3,
    sleeps: 6,
    about: "Wood stove, long sofa and a gate that opens onto the beach path.",
    nightly: 236,
    min: 3,
    alt: "White plank living room with a cast iron wood stove",
  },
  {
    id: "kitchen",
    name: "The Cook’s Flat",
    kind: "Apartment",
    beds: 2,
    sleeps: 4,
    about: "A proper kitchen above the bakery. Bread is ready from seven.",
    nightly: 174,
    min: 2,
    alt: "Kitchen with dark cabinets and a butcher block island",
  },
  {
    id: "wicker",
    name: "Wicker Room",
    kind: "Studio",
    beds: 1,
    sleeps: 2,
    about: "One wide bed, one big window and no television.",
    nightly: 128,
    min: 2,
    alt: "Bright studio with a low bed, rust linen and wicker baskets",
  },
];
