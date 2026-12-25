import { League_Gothic, Schibsted_Grotesk } from "next/font/google";
import s from "./contact-mail.module.css";
import { Desk } from "./desk";

const tall = League_Gothic({ subsets: ["latin"], variable: "--font-mail-display" });
const text = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-mail-body" });

export default function ContactMailPage() {
  return (
    <main className={`${s.root} ${tall.variable} ${text.variable}`}>
      <Desk>
        <div className={s.about}>
          <p>
            Tell us what your book has been through. Marit or Joss reads it and writes back within
            two days.
          </p>
          <div className={s.facts}>
            <address>
              <h2>Bench</h2>3 Weavers’ Row
              <br />
              Whitby
            </address>
            <div>
              <h2>Open</h2>
              Tuesday to Friday
              <br />
              9:00 to 16:00
            </div>
            <div>
              <h2>Faster</h2>
              <a href="tel:+441632960142">01632 960 142</a>
              <br />
              <a href="mailto:bench@quire.example">bench@quire.example</a>
            </div>
          </div>
        </div>
      </Desk>
    </main>
  );
}
