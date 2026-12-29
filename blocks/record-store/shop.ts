export const PHONE = "01632 960826";
export const PHONE_LINK = "tel:+441632960826";

export type GradeKey = "NM" | "VG+" | "VG" | "G+" | "G" | "P";

/** Best to worst. `worth` is the share of a clean copy's price that is left. */
export const grades: { key: GradeKey; name: string; worth: number; short: string; long: string }[] =
  [
    {
      key: "NM",
      name: "Near mint",
      worth: 1,
      short: "Looks unplayed, sounds unplayed.",
      long: "Played once or twice by somebody careful. No marks under a bright lamp, no noise between the songs.",
    },
    {
      key: "VG+",
      name: "Very good plus",
      worth: 0.75,
      short: "A few hairlines you see but do not hear.",
      long: "Cared for. A few hairlines when you tilt it to the lamp, and none of them reach the music.",
    },
    {
      key: "VG",
      name: "Very good",
      worth: 0.5,
      short: "Light crackle in the quiet parts.",
      long: "A record that went to parties. Light crackle in the quiet parts, gone once the band comes in.",
    },
    {
      key: "G+",
      name: "Good plus",
      worth: 0.25,
      short: "Crackles all the way, never skips.",
      long: "Crackle from start to finish, but it never skips. Good for the kitchen, not for headphones.",
    },
    {
      key: "G",
      name: "Good",
      worth: 0.1,
      short: "Loud wear, plays to the end.",
      long: "Good is a polite word. Deep marks and loud wear, though it does play through to the end.",
    },
    {
      key: "P",
      name: "Poor",
      worth: 0,
      short: "Skips or warped.",
      long: "It skips, or it is warped. We pay nothing for these, but we gladly take the sleeve for a bare record.",
    },
  ];

export type Sleeve = {
  id: string;
  band: string;
  title: string;
  year: number;
  style: string;
  disc: GradeKey;
  cover: GradeKey;
  note: string;
  price: number;
};

export const sleeves: Sleeve[] = [
  {
    id: "ferry",
    band: "Paper Ferry",
    title: "Low Water",
    year: 1971,
    style: "Folk",
    disc: "VG+",
    cover: "VG",
    note: "Owner's initials in pencil on the back.",
    price: 14,
  },
  {
    id: "steps",
    band: "Odile Brandt Trio",
    title: "Eleven Steps Down",
    year: 1966,
    style: "Jazz",
    disc: "VG",
    cover: "VG+",
    note: "The bass solo is where you hear it.",
    price: 22,
  },
  {
    id: "lifts",
    band: "The Slow Lifts",
    title: "Floor Nine",
    year: 1979,
    style: "Soul",
    disc: "VG+",
    cover: "VG+",
    note: "Lyric sheet still inside.",
    price: 16,
  },
  {
    id: "dune",
    band: "Kasimir Dune",
    title: "Dry Season Radio",
    year: 1983,
    style: "Synth",
    disc: "NM",
    cover: "VG+",
    note: "Came from a shop that never sold it.",
    price: 18,
  },
  {
    id: "market",
    band: "Ama Sarpong Band",
    title: "Market Closes Late",
    year: 1976,
    style: "Highlife",
    disc: "VG+",
    cover: "VG",
    note: "Corner bumped, side B is spotless.",
    price: 28,
  },
  {
    id: "tram",
    band: "Night Tram",
    title: "Last Stop, Stay On",
    year: 1981,
    style: "Post-punk",
    disc: "VG",
    cover: "G+",
    note: "Tape along the spine. Loud record, so it hides well.",
    price: 15,
  },
  {
    id: "glass",
    band: "Glass Parade",
    title: "Blue Room",
    year: 1987,
    style: "Pop",
    disc: "VG+",
    cover: "NM",
    note: "Kept in a plastic cover since new.",
    price: 12,
  },
  {
    id: "stage",
    band: "The Understudies",
    title: "Applause for Nobody",
    year: 1969,
    style: "Beat",
    disc: "VG",
    cover: "VG",
    note: "Small tick for four turns on the first song.",
    price: 20,
  },
  {
    id: "coast",
    band: "Hollow Coast",
    title: "Tidewrack",
    year: 1992,
    style: "Shoegaze",
    disc: "NM",
    cover: "NM",
    note: "First owner, played on a good deck.",
    price: 24,
  },
  {
    id: "kitchen",
    band: "Rosalind Achterberg",
    title: "Songs for a Small Kitchen",
    year: 1973,
    style: "Songwriter",
    disc: "G+",
    cover: "VG",
    note: "Lived in a kitchen, as told. Priced for it.",
    price: 9,
  },
  {
    id: "motor",
    band: "Motor Choir",
    title: "Idle",
    year: 1978,
    style: "Motorik",
    disc: "VG+",
    cover: "VG+",
    note: "One song a side. Both are clean.",
    price: 26,
  },
  {
    id: "roof",
    band: "Los Faroles Bajos",
    title: "Baile en la Azotea",
    year: 1968,
    style: "Cumbia",
    disc: "VG",
    cover: "VG",
    note: "Danced to, then looked after.",
    price: 32,
  },
  {
    id: "fold",
    band: "Ninefold",
    title: "Crease",
    year: 1995,
    style: "Electronic",
    disc: "VG+",
    cover: "VG+",
    note: "Two discs, both graded, same result.",
    price: 17,
  },
  {
    id: "rain",
    band: "Jun Hatori",
    title: "Rain on the Bus Roof",
    year: 1985,
    style: "Ambient",
    disc: "NM",
    cover: "VG+",
    note: "Paper strip on the side is still there.",
    price: 30,
  },
];

export const gradeOf = (key: GradeKey) => grades.find((g) => g.key === key) ?? grades[0];

export const pounds = (n: number) => (Number.isInteger(n) ? `£${n}` : `£${n.toFixed(2)}`);

export const FREE_POST = 80;
export const postRates = [
  { label: "1 record", upTo: 1, price: 4.8 },
  { label: "2 or 3 records", upTo: 3, price: 5.9 },
  { label: "4 or more", upTo: Number.POSITIVE_INFINITY, price: 8.2 },
];

export function postage(count: number, subtotal: number) {
  if (count === 0 || subtotal >= FREE_POST) return 0;
  return (postRates.find((r) => count <= r.upTo) ?? postRates[2]).price;
}

export type Kind = "everyday" | "wanted" | "rare";
/** What a near mint copy sells for in the shop. We pay half of that. */
export const kinds: { key: Kind; name: string; hint: string; sells: number }[] = [
  { key: "everyday", name: "Everyday", hint: "Charts, compilations", sells: 8 },
  { key: "wanted", name: "Wanted", hint: "Good bands, known albums", sells: 20 },
  { key: "rare", name: "Hard to find", hint: "Small labels, first pressings", sells: 48 },
];

export function estimate(count: number, kind: Kind, grade: GradeKey) {
  const sells = (kinds.find((k) => k.key === kind) ?? kinds[0]).sells;
  const middle = count * sells * gradeOf(grade).worth * 0.5;
  const low = Math.round(middle * 0.8);
  const high = Math.round(middle * 1.2);
  return { low, high, creditLow: Math.round(low * 1.25), creditHigh: Math.round(high * 1.25) };
}
