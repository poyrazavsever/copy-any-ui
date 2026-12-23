import { Archivo, Sora } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { type Chapter, Dial } from "./dial";
import s from "./timeline.module.css";

export const metadata = blockMetadata("sections", "timeline");

// Sora light is wide and open, which is what the huge numerals need. Archivo can go wide for the small text.
const display = Sora({ subsets: ["latin"], variable: "--font-timeline-display" });
const body = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-timeline-body" });

const chapters: Chapter[] = [
  {
    year: 1948,
    title: "A bench in Aarhus",
    text: "Inge Halden repairs ship radios in a rented boathouse, and starts keeping the good parts.",
  },
  {
    year: 1953,
    title: "The first set",
    text: "Forty table radios in oiled beech. Each is tuned by ear, and signed on the underside.",
  },
  {
    year: 1961,
    title: "One knob",
    text: "The Model 6 drops every control but one. Dealers call it unfinished. It sells for nineteen years.",
  },
  {
    year: 1974,
    title: "Out of the boathouse",
    text: "A storm takes the roof in January. By June the workshop is on the hill where it still stands.",
  },
  {
    year: 1989,
    title: "The quiet years",
    text: "Orders fall to three a week. Six people stay on and repair every Halden ever sold, free of charge.",
  },
  {
    year: 2003,
    title: "Back on air",
    text: "A film crew borrows a Model 6 for one scene. The phone rings until the spring.",
  },
  {
    year: 2016,
    title: "Same knob, new signal",
    text: "Internet radio arrives inside the 1961 case. The dial still turns, and still clicks into place.",
  },
  {
    year: 2026,
    title: "Open drawings",
    text: "Every part we make can be downloaded, printed and replaced at a kitchen table.",
  },
];

export default function TimelineSection() {
  return (
    <Dial
      className={`${s.root} ${display.variable} ${body.variable}`}
      chapters={chapters}
      start={3}
    />
  );
}
