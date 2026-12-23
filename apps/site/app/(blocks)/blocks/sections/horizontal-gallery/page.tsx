import { Archivo, Frank_Ruhl_Libre } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./horizontal-gallery.module.css";
import { type Painting, PaintingStrip } from "./painting-strip";

const serif = Frank_Ruhl_Libre({ subsets: ["latin"], weight: ["300", "700"] });
const sans = Archivo({ subsets: ["latin"], weight: ["400", "500"] });

export const metadata = blockMetadata("sections", "horizontal-gallery");

const theme = {
  "--sec-bg": "#fbfaf8",
  "--sec-fg": "#3a3832",
  "--sec-muted": "#716e65",
  "--sec-accent": "#9c3a24",
  "--sec-accent-fg": "#fbfaf8",
  "--sec-line": "#d6d3cb",
  "--font-display": serif.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

/**
 * Public-domain paintings from The Met's Open Access collection (CC0), cropped to one shape.
 * `life` is the painter's birth and death, `year` the date used on the line, `painted` its label.
 */
const paintings: Painting[] = [
  {
    file: "bronzino",
    title: "Portrait of a Young Man",
    artist: "Bronzino",
    life: [1503, 1572],
    year: 1535,
    painted: "painted in the 1530s",
  },
  {
    file: "holbein",
    title: "Hermann von Wedigh III",
    artist: "Hans Holbein the Younger",
    life: [1497, 1543],
    year: 1532,
    painted: "painted in 1532",
  },
  {
    file: "hals",
    title: "Merrymakers at Shrovetide",
    artist: "Frans Hals",
    life: [1582, 1666],
    year: 1616,
    painted: "painted about 1616",
  },
  {
    file: "van-dyck",
    title: "Queen Henrietta Maria",
    artist: "Anthony van Dyck",
    life: [1599, 1641],
    year: 1636,
    painted: "painted in 1636",
  },
  {
    file: "rembrandt",
    title: "Self-Portrait",
    artist: "Rembrandt van Rijn",
    life: [1606, 1669],
    year: 1660,
    painted: "painted in 1660",
  },
  {
    file: "vermeer",
    title: "Young Woman with a Water Pitcher",
    artist: "Johannes Vermeer",
    life: [1632, 1675],
    year: 1662,
    painted: "painted about 1662",
  },
  {
    file: "goya",
    title: "Manuel Osorio Manrique de Zuñiga",
    artist: "Francisco de Goya",
    life: [1746, 1828],
    year: 1787,
    painted: "painted in 1787",
  },
  {
    file: "vigee-le-brun",
    title: "Comtesse de la Châtre",
    artist: "Elisabeth Louise Vigée Le Brun",
    life: [1755, 1842],
    year: 1789,
    painted: "painted in 1789",
  },
  {
    file: "ingres",
    title: "Princesse de Broglie",
    artist: "Jean Auguste Dominique Ingres",
    life: [1780, 1867],
    year: 1852,
    painted: "painted from 1851 to 1853",
  },
  {
    file: "manet",
    title: "Young Lady in 1866",
    artist: "Edouard Manet",
    life: [1832, 1883],
    year: 1866,
    painted: "painted in 1866",
  },
  {
    file: "degas",
    title: "The Dance Class",
    artist: "Edgar Degas",
    life: [1834, 1917],
    year: 1874,
    painted: "painted in 1874",
  },
  {
    file: "sargent",
    title: "Madame X",
    artist: "John Singer Sargent",
    life: [1856, 1925],
    year: 1884,
    painted: "painted in 1883 and 1884",
  },
];

export default function HorizontalGallerySection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="hg-title">
      <header className={s.bar}>
        <p>Rooms 12 to 14</p>
        <h2 id="hg-title" className={s.title}>
          The Long Look
        </h2>
        <p>Free until 14 March</p>
      </header>
      <PaintingStrip paintings={paintings} start={7} />
    </section>
  );
}
