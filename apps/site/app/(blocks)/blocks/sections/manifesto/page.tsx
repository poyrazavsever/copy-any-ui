import { ArrowUpRight } from "lucide-react";
import { Host_Grotesk } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./manifesto.module.css";
import { type Piece, Statement } from "./statement";

export const metadata = blockMetadata("sections", "manifesto");

const grotesk = Host_Grotesk({ subsets: ["latin"], variable: "--font-manifesto" });

// Photos: Unsplash, free licence. The photo ids are in the URLs.
const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=520&h=280&fit=crop&q=80`;

const statement: Piece[] = [
  "Good",
  "bread",
  { src: photo("1509440159596-0249088772ff") },
  "asks",
  "for",
  "a",
  "slow",
  "night,",
  "a",
  "short",
  "list",
  { src: photo("1574323347407-f5e1ad6d020b") },
  "and",
  "a",
  "field",
  { src: photo("1500382017468-9049fed747ef") },
  "you",
  "can",
  "walk to.",
];

const links = ["The bakery", "Our flour", "Find a loaf"];

export default function ManifestoSection() {
  return (
    <Statement
      className={`${s.root} ${grotesk.variable}`}
      pieces={statement}
      footer={
        <ul className={s.links}>
          {links.map((l) => (
            <li key={l}>
              <a href={`#${l.toLowerCase().replaceAll(" ", "-")}`}>
                {l}
                <ArrowUpRight aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      }
    />
  );
}
