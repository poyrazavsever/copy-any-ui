import { ArrowUpRight } from "lucide-react";
import { Special_Gothic } from "next/font/google";
import { OPENS, works } from "./jobs";
import s from "./maintenance-marbles.module.css";
import { Letter, Run } from "./run";
import { Before, Behind, Still } from "./scene";
import { compact, type Track, wide } from "./track";

const sans = Special_Gothic({ subsets: ["latin"], axes: ["wdth"], variable: "--font-marbles" });

const scene = (track: Track) => (
  <>
    <Behind track={track} />
    <svg className={s.layer} viewBox={`0 0 ${track.width} ${track.height}`} aria-hidden="true">
      <path className={s.trail} data-trail="" />
    </svg>
    <div className={s.still} aria-hidden="true">
      <Still track={track} />
    </div>
    <div className={s.live} data-live="" aria-hidden="true" />
    <Before track={track} />
  </>
);

export default function MaintenanceMarblesPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <header className={s.nav}>
        <span className={s.brand}>Tansy Prints</span>
        <a href="#jobs">
          Status page
          <ArrowUpRight aria-hidden="true" />
        </a>
      </header>

      <Run
        onWide={scene(wide)}
        onCompact={scene(compact)}
        works={
          <section aria-labelledby="works">
            <h2 id="works">What still works</h2>
            <dl className={s.works}>
              {works.map(([what, how]) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>{how}</dd>
                </div>
              ))}
            </dl>
          </section>
        }
        mail={
          <section aria-labelledby="mail">
            <h2 id="mail">Hear when we open</h2>
            <Letter />
          </section>
        }
      >
        <h1>
          Shut for <br />
          repairs <br />
          until {OPENS}
        </h1>
        <p>
          Closed since 13:00 to move your photos to new machines. Each finished job rolls into the
          tube.
        </p>
      </Run>
    </main>
  );
}
