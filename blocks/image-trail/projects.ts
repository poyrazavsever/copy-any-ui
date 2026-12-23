export interface Project {
  word: string;
  what: string;
  year: string;
  /** Which --block-* colour stands behind the word, and how far along the word it stands (0 to 1). */
  block: "red" | "white" | "blue" | "yellow";
  x: number;
  /** Photo in /sections/image-trail; the one without is drawn in the component. */
  photo?: string;
  alt: string;
}

/**
 * Photos via Unsplash: Phil Desforges (lantern), Juan Carlos Becerra (balcony), Ed Parker (recline),
 * 준영 박 (archway), HARSHIT PR (nocturne), Andras Vas (pressing), Jocelyn Morales (hollow).
 */
export const projects: Project[] = [
  {
    word: "LANTERN",
    what: "Pendant lamp, spun steel",
    year: "2026",
    block: "red",
    x: 0.47,
    photo: "lantern",
    alt: "Grey pendant lamp in soft light",
  },
  {
    word: "NOCTURNE",
    what: "Seed catalogue, winter issue",
    year: "2026",
    block: "blue",
    x: 0.36,
    photo: "nocturne",
    alt: "Blue daisy with a red heart on black",
  },
  {
    word: "BALCONY",
    what: "Photographs for a housing co-op",
    year: "2025",
    block: "white",
    x: 0.62,
    photo: "balcony",
    alt: "White balconies stepping up a facade",
  },
  {
    word: "PRESSING",
    what: "Record sleeves, twelve of them",
    year: "2025",
    block: "red",
    x: 0.55,
    photo: "pressing",
    alt: "Close view of a red vinyl record",
  },
  {
    word: "HOLLOW",
    what: "Ceramics, first firing",
    year: "2024",
    block: "yellow",
    x: 0.4,
    photo: "hollow",
    alt: "Pale vase with a round opening on black",
  },
  {
    word: "BLINKER",
    what: "Mark for a night bus line",
    year: "2024",
    block: "red",
    x: 0.66,
    alt: "Black eye symbol on red",
  },
  {
    word: "ARCHWAY",
    what: "Signs for a parking house",
    year: "2023",
    block: "white",
    x: 0.45,
    photo: "archway",
    alt: "Concrete columns in a parking house",
  },
  {
    word: "RECLINE",
    what: "Folding chair, one sheet of steel",
    year: "2022",
    block: "yellow",
    x: 0.52,
    photo: "recline",
    alt: "Red chair in a dark room",
  },
];
