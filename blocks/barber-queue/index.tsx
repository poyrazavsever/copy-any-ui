import { Familjen_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./barber-queue.module.css";
import { Header, LiveQueue } from "./live-queue";
import { QueueProvider } from "./queue-context";
import { FindUs, Prices, Sums, Week } from "./sections";

const grotesk = Familjen_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#12382c",
  "--sec-muted": "#4a665b",
  "--sec-accent": "#0f4635",
  "--sec-accent-fg": "#ffffff",
  "--sec-turn": "#b33a22",
  "--sec-mid": "#6f9c89",
  "--sec-soft": "#93b9a8",
  "--sec-pale": "#c9ddd2",
  "--sec-wash": "#e8f0ec",
  "--sec-line": "#c4d3cb",
  "--font-display": grotesk.style.fontFamily,
  "--font-body": grotesk.style.fontFamily,
} as CSSProperties;

export default function BarberQueuePage() {
  return (
    <div className={s.root} style={theme}>
      <QueueProvider>
        <Header />
        <main>
          <LiveQueue />
          <Sums />
          <Prices />
          <Week />
          <section className={s.rules} aria-labelledby="rules-title">
            <h2 id="rules-title">Waiting at home</h2>
            <ol>
              <li>
                Set off when you are second in the row.{" "}
                <span>The kettle can stay on until then.</span>
              </li>
              <li>
                Not here when we call? We keep the chair for five minutes.{" "}
                <span>After that the next one sits down and you stay first.</span>
              </li>
              <li>
                Changed your mind? Leave the queue. <span>Everybody behind you moves up.</span>
              </li>
            </ol>
          </section>
          <FindUs />
        </main>
        <footer className={s.footer}>
          <p>Tolley Street Barbers</p>
          <p>
            <a href="mailto:hello@tolleystreet.example">hello@tolleystreet.example</a>
          </p>
          <p>
            <a href="#queue">Back to the queue</a>
          </p>
        </footer>
      </QueueProvider>
    </div>
  );
}
