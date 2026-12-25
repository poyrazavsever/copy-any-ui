import { DM_Mono, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { type Project, WorkIndex } from "./work-index";
import s from "./work-index.module.css";

const display = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--font-work-display" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-work-mono" });

// Photos: Unsplash, free licence. The photo ids are with the credits.

const projects: Project[] = [
  {
    name: "Fold House",
    kind: "Architecture",
    photo: "/blocks/work-index/fold-house.webp",
    alt: "Modern house with a timber-clad upper floor and a grey canopy",
  },
  {
    name: "Small Jungle",
    kind: "Packaging",
    photo: "/blocks/work-index/small-jungle.webp",
    alt: "Spiky succulent in a mint green pot",
  },
  {
    name: "Deep End Lamps",
    kind: "Campaign",
    photo: "/blocks/work-index/lamp.webp",
    alt: "White pendant lamp in front of a deep teal wall",
  },
  {
    name: "Loud & Clear",
    kind: "Identity",
    photo: "/blocks/work-index/headphones.webp",
    alt: "Black headphones on a bright yellow background",
  },
  {
    name: "North Stool",
    kind: "Art direction",
    photo: "/blocks/work-index/stool.webp",
    alt: "Pale wooden stool on a soft blue background",
  },
  {
    name: "Velvet Brothers",
    kind: "Online shop",
    photo: "/blocks/work-index/sofa.webp",
    alt: "Dark green velvet sofa against a pale pink wall",
  },
  {
    name: "Half Past",
    kind: "Launch film",
    photo: "/blocks/work-index/watches.webp",
    alt: "Two white wristwatches on a light grey surface",
  },
];

export default function WorkIndexSection() {
  return (
    <WorkIndex
      className={`${s.root} ${display.variable} ${mono.variable}`}
      projects={projects}
      start={3}
    />
  );
}
