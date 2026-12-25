import { Anton, Rethink_Sans } from "next/font/google";
import { Marionette } from "./marionette";
import s from "./puppet-strings.module.css";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-puppet-display" });
const body = Rethink_Sans({ subsets: ["latin"], variable: "--font-puppet-body" });

export default function PuppetStringsHero() {
  return (
    <section className={`${s.root} ${display.variable} ${body.variable}`}>
      <Marionette first="Long" second="shanks">
        <p className={s.about}>
          The slow adventures of a heron on seven strings. <br />
          Tin Lantern Theatre, 12 to 28 March.
        </p>
        <a href="#seats" className={s.seats}>
          Book seats
        </a>
      </Marionette>
    </section>
  );
}
