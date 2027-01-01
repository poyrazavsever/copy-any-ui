/** Right ascension in hours, declination in degrees (J2000), brightness in magnitudes: smaller is brighter. */
export type Star = [ra: number, dec: number, mag: number];

export const STARS = {
  // The Plough
  dubhe: [11.062, 61.75, 1.79],
  merak: [11.031, 56.38, 2.37],
  phecda: [11.897, 53.69, 2.44],
  megrez: [12.257, 57.03, 3.31],
  alioth: [12.9, 55.96, 1.77],
  mizar: [13.399, 54.93, 2.23],
  alkaid: [13.792, 49.31, 1.86],
  // Little Bear
  polaris: [2.53, 89.26, 1.98],
  kochab: [14.845, 74.16, 2.08],
  // Cassiopeia
  caph: [0.153, 59.15, 2.28],
  schedar: [0.675, 56.54, 2.24],
  navi: [0.945, 60.72, 2.47],
  ruchbah: [1.43, 60.24, 2.68],
  segin: [1.907, 63.67, 3.35],
  // Orion
  betelgeuse: [5.919, 7.41, 0.5],
  bellatrix: [5.419, 6.35, 1.64],
  mintaka: [5.533, -0.3, 2.23],
  alnilam: [5.604, -1.2, 1.69],
  alnitak: [5.679, -1.94, 1.77],
  saiph: [5.796, -9.67, 2.09],
  rigel: [5.242, -8.2, 0.13],
  // Taurus
  aldebaran: [4.599, 16.51, 0.86],
  elnath: [5.438, 28.61, 1.65],
  tianguan: [5.627, 21.14, 3],
  alcyone: [3.791, 24.11, 2.87],
  // Gemini
  castor: [7.577, 31.89, 1.58],
  pollux: [7.755, 28.03, 1.14],
  alhena: [6.629, 16.4, 1.92],
  tejat: [6.383, 22.51, 2.87],
  mebsuta: [6.732, 25.13, 3.06],
  wasat: [7.335, 21.98, 3.53],
  // Auriga
  capella: [5.278, 46, 0.08],
  menkalinan: [5.992, 44.95, 1.9],
  mahasim: [5.995, 37.21, 2.65],
  hassaleh: [4.95, 33.17, 2.69],
  // Alone
  sirius: [6.752, -16.72, -1.46],
  procyon: [7.655, 5.22, 0.34],
  regulus: [10.139, 11.97, 1.35],
  denebola: [11.818, 14.57, 2.14],
  mirfak: [3.405, 49.86, 1.79],
  algol: [3.136, 40.96, 2.12],
  hamal: [2.12, 23.46, 2],
  almach: [2.065, 42.33, 2.1],
  mirach: [1.162, 35.62, 2.05],
  alpheratz: [0.14, 29.09, 2.06],
  arcturus: [14.261, 19.18, -0.05],
  vega: [18.616, 38.78, 0.03],
  deneb: [20.69, 45.28, 1.25],
} satisfies Record<string, Star>;

export type StarId = keyof typeof STARS;
export type Figure = { id: string; name: string; words: string; lines: StarId[][] };

export const FIGURES: Figure[] = [
  {
    id: "orion",
    name: "Orion",
    words: "Three stars in a short row are his belt.",
    lines: [
      ["betelgeuse", "bellatrix", "mintaka", "rigel", "saiph", "alnitak", "betelgeuse"],
      ["mintaka", "alnilam", "alnitak"],
    ],
  },
  {
    id: "plough",
    name: "The Plough",
    words: "Seven stars of the Great Bear. They never set here.",
    lines: [["alkaid", "mizar", "alioth", "megrez", "phecda", "merak", "dubhe", "megrez"]],
  },
  {
    id: "cassiopeia",
    name: "Cassiopeia",
    words: "Five stars like a W. They never set here.",
    lines: [["caph", "schedar", "navi", "ruchbah", "segin"]],
  },
  {
    id: "taurus",
    name: "Taurus",
    words: "Aldebaran, its eye, looks a little orange.",
    lines: [
      ["elnath", "aldebaran", "tianguan"],
      ["aldebaran", "alcyone"],
    ],
  },
  {
    id: "gemini",
    name: "Gemini",
    words: "Castor and Pollux are the heads of the twins.",
    lines: [
      ["castor", "mebsuta", "tejat"],
      ["pollux", "wasat", "alhena"],
      ["castor", "pollux"],
    ],
  },
  {
    id: "auriga",
    name: "Auriga",
    words: "Capella, its brightest star, passes almost overhead.",
    lines: [["capella", "menkalinan", "mahasim", "elnath", "hassaleh", "capella"]],
  },
];

export const ALONE: { star: StarId; name: string }[] = [
  { star: "polaris", name: "Pole star" },
  { star: "sirius", name: "Sirius" },
];
