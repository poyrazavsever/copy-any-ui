import { Fira_Sans, Geist_Mono } from "next/font/google";
import s from "./location.module.css";
import { TrailMap } from "./trail-map";

export const metadata = { title: "Location section · drapeui" };

const display = Fira_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-loc-display",
});
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-loc-mono" });

export default function LocationSection() {
  return (
    <section
      className={`${display.variable} ${mono.variable} ${s.section}`}
      aria-labelledby="location-title"
    >
      <TrailMap>
        <h2 id="location-title" className={s.title}>
          Walk to a <em>warm hut</em> at the end of the day
        </h2>
        <p className={s.lead}>
          Hollin keeps staffed huts in six mountain regions. Pick one to see where the path starts.
        </p>
      </TrailMap>
    </section>
  );
}
