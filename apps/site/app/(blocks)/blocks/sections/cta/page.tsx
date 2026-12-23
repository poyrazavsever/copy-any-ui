import { Archivo, Figtree } from "next/font/google";
import s from "./cta.module.css";
import { Spotlight } from "./spotlight";

export const metadata = { title: "Spotlight CTA section · drapeui" };

const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-cta-display" });
const body = Figtree({ subsets: ["latin"], variable: "--font-cta-body" });

export default function CtaSection() {
  return (
    <section
      className={`${s.root} ${display.variable} ${body.variable}`}
      aria-labelledby="cta-title"
    >
      <Spotlight>
        <h2 id="cta-title" className={s.title} data-lit>
          Friday is
          <br />
          still open
        </h2>
        <a href="#book" className={s.button} data-lit>
          Book the stage
        </a>
      </Spotlight>
    </section>
  );
}
