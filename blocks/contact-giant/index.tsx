import { Schibsted_Grotesk } from "next/font/google";
import s from "./contact-giant.module.css";
import { Form } from "./form";
import { Rubber } from "./rubber";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-giant" });

export default function ContactGiantPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <h1 className={s.unseen}>Contact</h1>
      <Rubber>
        <section className={s.sheet} data-floor="sheet" aria-labelledby="ask">
          <h2 id="ask">Bring us your loudest idea.</h2>
          <Form />
          <dl className={s.room}>
            <div>
              <dt>Room</dt>
              <dd>620 standing</dd>
            </div>
            <div>
              <dt>Stage</dt>
              <dd>9 by 6 metres</dd>
            </div>
            <div>
              <dt>Load in</dt>
              <dd>From 14:00, by water too</dd>
            </div>
          </dl>
        </section>
        <address className={s.info} data-floor="info">
          <strong>Dry Dock</strong>
          <span>
            Slip 4, Harbour Road
            <br />
            Doors from six, most nights
          </span>
          <a href="mailto:hello@drydock.example">hello@drydock.example</a>
        </address>
      </Rubber>
    </main>
  );
}
