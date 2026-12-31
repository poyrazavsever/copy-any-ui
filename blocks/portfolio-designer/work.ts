export const EMAIL = "hello@odalysbrandt.example";

export const KINDS = ["Objects", "Brands", "Pictures"] as const;
export type Kind = (typeof KINDS)[number];

export type Job = {
  id: string;
  year: number;
  title: string;
  client: string;
  role: string;
  kind: Kind;
  text: string;
  src: string;
  alt: string;
  /** Cut-out pictures stand whole on a flat colour; photos fill the frame. */
  ground?: string;
};

export const JOBS: Job[] = [
  {
    id: "stool",
    year: 2026,
    title: "Seventy high",
    client: "Tegel & Zoon",
    role: "Product design",
    kind: "Objects",
    text: "A kitchen stool from one plank width. Two rails, no screws you can see, and a slot in the seat so one hand can carry it.",
    src: "/blocks/portfolio-designer/stool.webp",
    alt: "Pale wooden stool with a slot in the seat, against light blue",
  },
  {
    id: "jug",
    year: 2025,
    title: "Forty dots",
    client: "Ovenhuis",
    role: "Identity and packaging",
    kind: "Brands",
    text: "The pottery already had its logo; it was on the jug. We took the blue dot, one size for each product, and left out the rest.",
    src: "/blocks/portfolio-designer/jug.webp",
    alt: "White jug with large hand-painted blue dots",
    ground: "--page-accent",
  },
  {
    id: "lamp",
    year: 2025,
    title: "Low light",
    client: "Studio Halm",
    role: "Product design",
    kind: "Objects",
    text: "A pendant for above the table. The shade ends just under eye level, so you see the soup and not the bulb.",
    src: "/blocks/portfolio-designer/lamp.webp",
    alt: "Pale grey pendant lamp, lit, in front of a dark teal wall",
  },
  {
    id: "headphones",
    year: 2024,
    title: "Quiet week",
    client: "Morrow Audio",
    role: "Photo direction",
    kind: "Pictures",
    text: "One launch, one colour, one lamp. Twelve pictures in two days, all of them taken straight from above.",
    src: "/blocks/portfolio-designer/headphones.webp",
    alt: "Black headphones lying on bright yellow",
  },
  {
    id: "sofa",
    year: 2023,
    title: "Two and a half seats",
    client: "Tegel & Zoon",
    role: "Product design",
    kind: "Objects",
    text: "Room for two, or for one with a blanket. It comes through a door of seventy centimetres because the arms are bolted on.",
    src: "/blocks/portfolio-designer/sofa.webp",
    alt: "Dark green velvet sofa on wooden legs in front of a white wall",
  },
  {
    id: "watches",
    year: 2022,
    title: "Nothing on the dial",
    client: "Ansel Time",
    role: "Photo direction",
    kind: "Pictures",
    text: "A watch that shows an empty black face until you lift your arm. So we photographed the strap.",
    src: "/blocks/portfolio-designer/watches.webp",
    alt: "Two white watches lying on pale grey, one from the front and one from the back",
  },
  {
    id: "mugs",
    year: 2021,
    title: "Stack them",
    client: "Ovenhuis",
    role: "Identity and shop",
    kind: "Brands",
    text: "Two glazes and one rule: the colours of the mugs are the colours of the brand. The shop changes when the kiln does.",
    src: "/blocks/portfolio-designer/mugs.webp",
    alt: "A blue mug standing on a yellow mug",
    ground: "--page-pale",
  },
  {
    id: "speaker",
    year: 2019,
    title: "Wooden box",
    client: "Own project",
    role: "Product design",
    kind: "Objects",
    text: "My first object as a studio, and still only a drawing. A speaker with one button, because the other buttons are on your phone.",
    src: "/blocks/portfolio-designer/speaker.webp",
    alt: "Computer image of a wooden speaker with two black cones and a small yellow button",
    ground: "--page-lilac",
  },
];
