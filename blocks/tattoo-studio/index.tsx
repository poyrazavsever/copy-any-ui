import { IBM_Plex_Sans_Condensed, Syncopate } from "next/font/google";
import type { CSSProperties } from "react";
import { Arm } from "./arm";
import { Care } from "./care";
import { Cover } from "./cover";
import { Dock } from "./dock";
import { ARTISTS, byId, DEPOSIT, DRAWINGS, type Style } from "./drawings";
import { Flash, StudioRoot, TryOn } from "./studio";
import s from "./tattoo-studio.module.css";

const display = Syncopate({ subsets: ["latin"], weight: "700" });
const body = IBM_Plex_Sans_Condensed({ subsets: ["latin"], weight: ["300", "400", "600", "700"] });

const theme = {
  "--sec-bg": "#d8d0c6",
  "--sec-fg": "#171c33",
  "--sec-muted": "#494a58",
  "--sec-accent": "#ff5f4c",
  "--sec-accent-fg": "#171c33",
  "--sec-light": "#ebe6df",
  "--sec-line": "#a9a197",
  "--sec-field": "#7d776f",
  "--sec-on-ink": "#ebe6df",
  "--sec-on-ink-soft": "#b9b8c2",
  "--sec-ink-line": "#434a68",
  "--sec-steel": "#6b7186",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const STYLES: Style[] = ["fine", "black", "dots"];
const FRIDAY = ["pin", "pear", "hills", "urchin"].map(byId);

export default function TattooStudioPage() {
  return (
    <StudioRoot theme={theme}>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Sennight
        </a>
        <nav aria-label="Main">
          <a href="#artists">Artists</a>
          <a href="#friday">Friday flash</a>
          <a href="#cover-ups">Cover-ups</a>
          <a href="#aftercare">Aftercare</a>
          <a href="#visit">Visit</a>
        </nav>
        <a className={s.call} href="tel:01632960268">
          01632 960268
        </a>
      </header>

      <main>
        <section className={s.hero} aria-labelledby="hero-title">
          <h1 id="hero-title">Think it over</h1>
          <p className={s.lead}>
            Tattoo studio in Corvenham. Put a drawing on the arm, size it, sleep on it for a week.
          </p>
          <Arm />
          <Dock />
        </section>

        <section className={s.artists} id="artists" aria-labelledby="artists-title">
          <h2 id="artists-title">Three people, three ways to draw</h2>
          {STYLES.map((style) => {
            const artist = ARTISTS[style];
            return (
              <article key={style} data-style={style}>
                <div className={s.who}>
                  <h3>{artist.name}</h3>
                  <p>{artist.about}</p>
                  <dl>
                    <div>
                      <dt>Draws</dt>
                      <dd>{artist.style}</dd>
                    </div>
                    <div>
                      <dt>Per hour</dt>
                      <dd>£{artist.rate}</dd>
                    </div>
                    <div>
                      <dt>Here</dt>
                      <dd>{artist.days}</dd>
                    </div>
                  </dl>
                </div>
                <ul>
                  {DRAWINGS.filter((d) => d.style === style).map((d) => (
                    <li key={d.id}>
                      <TryOn drawing={d} className={s.work}>
                        <Flash drawing={d} weight={0.8} square />
                        <span>
                          {d.name}
                          <small>
                            {d.min} to {d.max} cm
                          </small>
                        </span>
                      </TryOn>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </section>

        <section className={s.friday} id="friday" aria-labelledby="friday-title">
          <h2 id="friday-title">Friday flash</h2>
          <Flash drawing={byId("snake")} weight={0.35} className={s.long} />
          <div className={s.walk}>
            <p>
              The one day without an appointment. Walk in from 12:00 to 18:00, pick from the sheet,
              £90 each at up to 5 cm. Three artists, eight people each, so 24 places.
            </p>
            <p>
              The sheet goes up the Friday before. You still get your week to think, and you still
              bring ID.
            </p>
          </div>
          <ul>
            {FRIDAY.map((d) => (
              <li key={d.id}>
                <TryOn drawing={d}>
                  <Flash drawing={d} weight={1.2} square />
                  <span>{d.name}</span>
                </TryOn>
              </li>
            ))}
          </ul>
        </section>

        <Cover />

        <section className={s.clean} aria-labelledby="clean-title">
          <h2 id="clean-title">Clean, and you can watch</h2>
          <ul>
            <li>
              <b>Needles are used once.</b> Sterile, sealed, opened in front of you, then straight
              into the sharps bin.
            </li>
            <li>
              <b>Gloves are changed</b> whenever we touch anything that is not you.
            </li>
            <li>
              <b>Chair, lamp and machine</b> are disinfected and wrapped fresh for every person.
            </li>
            <li>
              <b>Ink is poured into a new cup</b> for you. We write down the batch and throw the
              rest away.
            </li>
            <li>
              <b>Registered with the council.</b> The certificate hangs by the door.
            </li>
          </ul>
        </section>

        <Care />

        <section className={s.not} aria-labelledby="not-title">
          <h2 id="not-title">Who we do not tattoo</h2>
          <ul>
            <li>
              <b>Anyone under 18.</b>
              <span>
                It is the law in the UK, and a parent’s note does not change it. Bring ID.
              </span>
            </li>
            <li>
              <b>Anyone who is not sober.</b>
              <span>Drink or drugs, even a little. We will find you another day.</span>
            </li>
            <li>
              <b>Anyone pregnant or breastfeeding.</b>
              <span>It can wait, and so can we.</span>
            </li>
            <li>
              <b>Sunburnt, broken or infected skin.</b>
              <span>Come back when it has healed.</span>
            </li>
          </ul>
          <p>
            Diabetes, a skin or heart condition, allergies, or medicine that thins the blood or
            affects your immune system? Talk to your doctor before you book, and tell us.
          </p>
        </section>

        <section className={s.deposit} aria-labelledby="deposit-title">
          <h2 id="deposit-title">£{DEPOSIT} holds your date</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">What happens</th>
                <th scope="col">Your £{DEPOSIT}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">You are still in your seven days</th>
                <td>Not asked for yet</td>
              </tr>
              <tr>
                <th scope="row">You come and get tattooed</th>
                <td>Comes off the price</td>
              </tr>
              <tr>
                <th scope="row">You move the date, 48 hours ahead or more</th>
                <td>Moves with you, once</td>
              </tr>
              <tr>
                <th scope="row">You cancel, 48 hours ahead or more</th>
                <td>Back to you in full</td>
              </tr>
              <tr>
                <th scope="row">You cancel later, or do not come</th>
                <td>Goes to the artist</td>
              </tr>
              <tr>
                <th scope="row">We cancel</th>
                <td>Back to you in full</td>
              </tr>
            </tbody>
          </table>
        </section>
      </main>

      <footer className={s.visit} id="visit">
        <div>
          <h2 id="visit-title">Slept on it?</h2>
          <p>
            Ring us or write with the drawing, the size and where it goes. We answer Tuesday to
            Saturday.
          </p>
          <p className={s.reach}>
            <a href="tel:01632960268">01632 960268</a>
            <a href="mailto:book@sennight.example">book@sennight.example</a>
          </p>
        </div>
        <address>
          Sennight Tattoo
          <br />9 Larder Steps
          <br />
          Corvenham
          <span>Up the stairs, above the key cutter. Ring for the step-free door.</span>
        </address>
        <dl>
          <div>
            <dt>Tuesday to Thursday</dt>
            <dd>11:00 to 19:00</dd>
          </div>
          <div>
            <dt>Friday, walk in</dt>
            <dd>12:00 to 18:00</dd>
          </div>
          <div>
            <dt>Saturday</dt>
            <dd>10:00 to 17:00</dd>
          </div>
          <div>
            <dt>Sunday, Monday</dt>
            <dd>Closed</dd>
          </div>
        </dl>
        <p className={s.word}>Sennight: an old English word for a week. Seven nights.</p>
      </footer>
    </StudioRoot>
  );
}
