import { Instrument_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Countdown } from "./countdown";
import s from "./countdown.module.css";

const face = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

export const metadata = blockMetadata("sections", "countdown");

const theme = {
  "--sec-bg": "#ec4128",
  "--sec-fg": "#1c0906",
  "--sec-muted": "#3d110a",
  "--sec-accent": "#1c0906",
  "--sec-accent-fg": "#ffe9e0",
  "--sec-line": "#1c0906",
  "--sec-paper-back": "#ff9b82",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

/*
 * Photos from Unsplash, cropped: Ryunosuke Kikuno (photo-1600148272607-7bbf03a40d3b), The
 * Metropolitan Museum of Art (photo-1787074191744-98b91b5c973d), Konstantinos Hasandras
 * (photo-1542395118-9d95347995bc), Ivan Lom (photo-1631903234610-c25aed8d104c), Vitalii
 * Khodzinskyi (photo-1708961465136-e24550f3acd5).
 */
const acts = [
  {
    img: "synth",
    name: "Tin Harbour",
    from: "Rotterdam",
    set: "Two hours of patch cables",
    alt: "A wall of modular synthesizer with red and yellow cables",
  },
  {
    img: "bass",
    name: "Oda Vell",
    from: "Bergen",
    set: "Bowed bass, very slow",
    alt: "The body of an old viol against a grey wall",
  },
  {
    img: "vinyl",
    name: "Side C",
    from: "Lyon",
    set: "Records nobody reissued",
    alt: "A needle on a blue record",
  },
  {
    img: "stage",
    name: "Pale Exit",
    from: "Leeds",
    set: "Live, behind the screens",
    alt: "A drum kit in front of bright white panels on a teal stage",
  },
  {
    img: "drums",
    name: "Moss & Kettle",
    from: "Ghent",
    set: "One kit, one lamp",
    alt: "A drum kit under a single spotlight",
  },
];

export default function CountdownSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="countdown-title">
      <div className={s.frame}>
        <header className={s.head}>
          <a className={s.ticket} href="#tickets">
            Get your ticket
          </a>
          <h2 id="countdown-title" className={s.title}>
            time left until Low Ceiling
          </h2>
        </header>
        <Countdown />
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the row scrolls sideways on phones */}
        <ul className={s.acts} aria-label="Line-up" tabIndex={0}>
          {acts.map((a) => (
            <li key={a.img} className={s.act}>
              {/* biome-ignore lint/performance/noImgElement: a fixed-size static asset */}
              <img src={`/sections/countdown/${a.img}.webp`} alt={a.alt} width={560} height={560} />
              <p className={s.line}>
                <strong>{a.name}</strong>
                <span>{a.from}</span>
              </p>
              <p className={s.set}>{a.set}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
