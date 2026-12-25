import { ArrowUpRight } from "lucide-react";
import { Host_Grotesk } from "next/font/google";
import s from "./manifesto.module.css";
import { type Piece, Statement } from "./statement";

const grotesk = Host_Grotesk({ subsets: ["latin"], variable: "--font-manifesto" });

// Photos: Unsplash, free licence. The photo ids are with the credits.

const statement: Piece[] = [
  "Good",
  "bread",
  { src: "/blocks/manifesto/bread.webp" },
  "asks",
  "for",
  "a",
  "slow",
  "night,",
  "a",
  "short",
  "list",
  { src: "/blocks/manifesto/wheat.webp" },
  "and",
  "a",
  "field",
  { src: "/blocks/manifesto/field.webp" },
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
