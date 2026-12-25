import { Gabarito } from "next/font/google";
import s from "./slide-buttons.module.css";
import { Slider } from "./slider";

const sans = Gabarito({ subsets: ["latin"], variable: "--font-slide" });

export default function SlideButtonsSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="slide-title">
      <header className={s.head}>
        <h2 id="slide-title" className={s.title}>
          Slide, and it’s done
        </h2>
        <p className={s.lead}>Six confirm buttons nobody presses by accident.</p>
      </header>
      <div className={s.grid}>
        <Slider thing="kettle" label="Make the tea" done="Tea’s ready" />
        <Slider thing="plug" label="Turn on the lights" done="Lights on" />
        <Slider thing="match" label="Light the candle" done="Lit" />
        <Slider thing="bolt" label="Lock the shed" done="Locked" />
        <Slider thing="stamp" label="Post the letter" done="Posted" />
        <Slider thing="curtain" label="Start the show" done="Curtain up" />
      </div>
    </section>
  );
}
