import { Host_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { FloatingGallery, type Photo } from "./floating-gallery";
import s from "./gallery.module.css";

const grotesk = Host_Grotesk({ subsets: ["latin"], weight: ["400", "500"] });

export const metadata = blockMetadata("sections", "gallery");

const theme = {
  "--sec-bg": "#fbfaf7",
  "--sec-fg": "#15170f",
  "--sec-muted": "#61645a",
  "--sec-accent": "#d9f24a",
  "--sec-accent-fg": "#15170f",
  "--sec-shadow": "rgba(28, 32, 18, 0.22)",
  "--font-display": grotesk.style.fontFamily,
  "--font-body": grotesk.style.fontFamily,
} as CSSProperties;

/**
 * x / y: resting place as an offset from the centre, in vw / svh. `size` is the width in vw.
 * `m` is the same trio for phones. depth: 0 is far away (soft, slow), 1 is right in front of you.
 *
 * Photos via Unsplash: Fernando Paredes Murillo (dune), Shifaaz Shamoon (shore), Ian Keefe (cabin),
 * Joshua Kettle (harbour), Robert Lukeman (falls), Paulius Dragunas (light), Vivek Kumar (tea),
 * Sifan Liu (salt), Kyle Glenn (fog), Alexandr Hovhannisyan (poppies).
 */
const photos: Photo[] = [
  {
    file: "fog",
    w: 1400,
    h: 933,
    alt: "Fir trees half lost in low cloud",
    title: "Above the logging road",
    note: "Day two. The view was meant to be a lake.",
    x: -13.5,
    y: 25,
    size: 17,
    m: [-21, 23, 36],
    depth: 0,
  },
  {
    file: "poppies",
    w: 1000,
    h: 1333,
    alt: "A field of red poppies running to blue hills",
    title: "Poppies, both sides",
    note: "We stopped the car for five minutes and stayed for lunch.",
    x: 11.5,
    y: -15,
    size: 13.5,
    m: [17, -21, 29],
    depth: 0.08,
  },
  {
    file: "salt",
    w: 1400,
    h: 934,
    alt: "Cracked salt flat under a pink evening sky",
    title: "Salt, all the way out",
    note: "It crunches like snow. Nobody tells you that.",
    x: 14,
    y: 30.5,
    size: 15.5,
    m: [23, 32, 38],
    depth: 0.4,
  },
  {
    file: "cabin",
    w: 1000,
    h: 1500,
    alt: "Lit timber lodge reflected in a half-frozen lake",
    title: "The lodge with one key",
    note: "They leave it under the third log.",
    x: -26,
    y: -17,
    size: 13,
    m: [-31, -27, 27],
    depth: 0.45,
  },
  {
    file: "falls",
    w: 1400,
    h: 847,
    alt: "Tall waterfall dropping into a green valley at dusk",
    title: "Behind the falls",
    note: "There is a path. Bring a second pair of socks.",
    x: -6,
    y: -35,
    size: 14.5,
    m: [-6, -39, 40],
    depth: 0.55,
  },
  {
    file: "harbour",
    w: 1000,
    h: 1000,
    alt: "Red boathouses along a calm harbour",
    title: "Harbour, 7 a.m.",
    note: "The bakery opens when the first boat is in.",
    x: 32.5,
    y: -20,
    size: 14,
    m: [38, -34, 26],
    depth: 0.6,
  },
  {
    file: "tea",
    w: 1400,
    h: 933,
    alt: "Tea bushes folding over misty hills",
    title: "Tea country",
    note: "Rain at three, every day, for eleven days.",
    x: -26.5,
    y: 35,
    size: 14,
    m: [-28, 39, 34],
    depth: 0.75,
  },
  {
    file: "shore",
    w: 1000,
    h: 1778,
    alt: "White surf between sand and deep green water, from above",
    title: "Low tide",
    note: "You have two hours, then the beach is gone.",
    x: -38,
    y: 11,
    size: 11.5,
    m: [-41, 21, 20],
    depth: 0.85,
  },
  {
    file: "light",
    w: 1400,
    h: 858,
    alt: "White lighthouse on a rock pier after sunset",
    title: "End of the pier",
    note: "The keeper retired. The light did not.",
    x: 22.5,
    y: 12,
    size: 14.5,
    m: [34, 20, 32],
    depth: 0.9,
  },
  {
    file: "dune",
    w: 1000,
    h: 1500,
    alt: "Orange dune with a sharp crest under thin cloud",
    title: "The tall one",
    note: "Forty minutes up, one minute down.",
    x: 38.5,
    y: 24,
    size: 12,
    m: [5, 38, 22],
    depth: 1,
  },
];

export default function GallerySection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="gallery-title">
      <FloatingGallery photos={photos}>
        <h2 id="gallery-title" className={s.title}>
          Far from
          <br />
          the desk
        </h2>
        <p className={s.lede}>Ten stops from a year of slow trips. Open one to hear about it.</p>
      </FloatingGallery>
    </section>
  );
}
