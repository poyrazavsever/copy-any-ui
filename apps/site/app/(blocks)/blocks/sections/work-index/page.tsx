import { DM_Mono, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { type Project, WorkIndex } from "./work-index";
import s from "./work-index.module.css";

export const metadata = blockMetadata("sections", "work-index");

const display = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--font-work-display" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-work-mono" });

// Photos: Unsplash, free licence. The photo ids are in the URLs.
const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=1000&h=720&fit=crop&q=80`;

const projects: Project[] = [
  {
    name: "Fold Hall",
    kind: "Wayfinding",
    photo: photo("1487958449943-2429e8be8625"),
    alt: "Angular white museum building against a pale sky",
  },
  {
    name: "Small Jungle",
    kind: "Packaging",
    photo: photo("1485955900006-10f4d324d411"),
    alt: "Spiky succulent in a mint green pot",
  },
  {
    name: "Deep End Lamps",
    kind: "Campaign",
    photo: photo("1513506003901-1e6a229e2d15"),
    alt: "White pendant lamp in front of a deep teal wall",
  },
  {
    name: "Loud & Clear",
    kind: "Identity",
    photo: photo("1505740420928-5e560c06d30e"),
    alt: "Black headphones on a bright yellow background",
  },
  {
    name: "North Stool",
    kind: "Art direction",
    photo: photo("1503602642458-232111445657"),
    alt: "Pale wooden stool on a soft blue background",
  },
  {
    name: "Velvet Brothers",
    kind: "Online shop",
    photo: photo("1555041469-a586c61ea9bc"),
    alt: "Dark green velvet sofa against a pale pink wall",
  },
  {
    name: "Half Past",
    kind: "Launch film",
    photo: photo("1523275335684-37898b6baf30"),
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
