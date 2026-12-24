export type Project = {
  id: string;
  name: string;
  what: string;
  place: string;
  year: number;
  alt: string;
  /** Share of the row's width. */
  wide: number;
  /** Height at rest and which part of the picture shows then, both as a share of the first screen or picture. */
  rest: number;
  focus: number;
};

export const PROJECTS: Project[] = [
  {
    id: "loom-street",
    name: "Loom Street",
    what: "Thirty-one flats",
    place: "Leeds",
    year: 2025,
    alt: "Pale facade with long windows and a deep square balcony",
    wide: 13,
    rest: 0.3,
    focus: 0.3,
  },
  {
    id: "chapel-row",
    name: "Chapel Row Library",
    what: "New reading room",
    place: "Bath",
    year: 2025,
    alt: "Daylight falling between two tall concrete walls",
    wide: 12,
    rest: 0.17,
    focus: 0.16,
  },
  {
    id: "millers-cottage",
    name: "Miller's Cottage",
    what: "Repair and new roof",
    place: "Ludlow",
    year: 2024,
    alt: "Small white wooden house between trees",
    wide: 15,
    rest: 0.24,
    focus: 0.52,
  },
  {
    id: "corn-exchange",
    name: "Corn Exchange",
    what: "Offices and a market hall",
    place: "Ipswich",
    year: 2023,
    alt: "Sharp corner of a building clad in ochre panels",
    wide: 11,
    rest: 0.155,
    focus: 0.08,
  },
  {
    id: "saltmarsh-barns",
    name: "Saltmarsh Barns",
    what: "House in three parts",
    place: "Orford",
    year: 2023,
    alt: "Black gabled barns on a grassy ridge under heavy clouds",
    wide: 15,
    rest: 0.265,
    focus: 0.32,
  },
  {
    id: "number-seven",
    name: "Number Seven",
    what: "Townhouse, opened up",
    place: "Lewes",
    year: 2022,
    alt: "Peach coloured house front with a dark red door",
    wide: 11,
    rest: 0.18,
    focus: 0.42,
  },
  {
    id: "weir-gallery",
    name: "Weir Gallery",
    what: "Two rooms and a stair",
    place: "Hexham",
    year: 2021,
    alt: "White stairwell with dark bridges crossing under a skylight",
    wide: 13,
    rest: 0.235,
    focus: 0.22,
  },
  {
    id: "northgate",
    name: "Northgate",
    what: "Homes above a bakery",
    place: "Stroud",
    year: 2020,
    alt: "Corner of a white building with timber panels against a clear sky",
    wide: 10,
    rest: 0.16,
    focus: 0.3,
  },
];

export const picture = (id: string) => `/blocks/about-studio/${id}.webp`;
