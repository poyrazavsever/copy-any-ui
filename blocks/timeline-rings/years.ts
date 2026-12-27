/** The company in one table: orders sent out per year, the first year first. Ring width comes from it. */
export const first = 1964;

export const orders = [
  96, 128, 150, 171, 189, 214, 236, 262, 281, 256, 214, 231, 122, 248, 287, 312, 264, 221, 238, 269,
  301, 334, 362, 148, 205, 318, 377, 352, 298, 341, 389, 432, 468, 497, 541, 560, 588, 552, 571,
  596, 623, 641, 607, 286, 398, 321, 356, 404, 437, 466, 512, 538, 571, 602, 589, 617, 384, 655,
  688, 612, 634, 661,
];

export const last = first + orders.length - 1;
export const indexOf = (year: number) => year - first;

export type Mark = "dry" | "fire" | "flood";
export const marks: { year: number; kind: Mark; name: string }[] = [
  { year: 1976, kind: "dry", name: "Dry" },
  { year: 1987, kind: "fire", name: "Fire" },
  { year: 2007, kind: "flood", name: "Flood" },
];

/** The years somebody still talks about at lunch. */
export const stories: Record<number, string> = {
  1964: "Agnes and Wilf Tarn buy a second-hand saw and put it in a cow shed.",
  1967: "First full-time sawyer. He stays for thirty-one years.",
  1972: "The barn at Low Garth goes up, all from our larch.",
  1976: "Dry year. The beck stops in July and the saw stands still for ten weeks.",
  1979: "We buy a kiln. Boards leave dry for the first time.",
  1981: "Few people are building. We cut fence posts and wait.",
  1987: "Fire in the drying shed. We lose the roof, the kiln and most of the year.",
  1990: "Their daughter Ruth takes over the saw, then the books.",
  1995: "Eleven boats on the coast are planked with our boards.",
  1998: "The sawyer retires. The bandsaw he hated arrives a week later.",
  2005: "The best year so far. Three lorries, and still late.",
  2007: "Flood. The beck comes back with interest and leaves silt in every motor.",
  2009: "A quiet market. We plant forty thousand larches while we wait.",
  2014: "Sun on the shed roof now runs the saw from April to September.",
  2017: "Ruth's son Callum comes home from the city, for a summer.",
  2020: "Shut for nine weeks. Nobody lets go of the dogs.",
  2022: "The widest ring in the tree: 688 orders.",
  2025: "Callum runs the saw. Ruth still checks his sums.",
};

/** A year without a story of its own still says how it went. */
export function tell(year: number) {
  const own = stories[year];
  if (own) return own;
  const i = indexOf(year);
  const by = orders[i] - orders[i - 1];
  if (by === 0) return "Exactly as many orders as the year before.";
  return `${Math.abs(by)} orders ${by > 0 ? "more" : "fewer"} than the year before. Nobody wrote down why.`;
}
