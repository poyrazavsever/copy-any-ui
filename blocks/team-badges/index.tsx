import { Hanken_Grotesk } from "next/font/google";
import { Line } from "./line";
import s from "./team-badges.module.css";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-badges" });

export default function TeamBadgesPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <header className={s.head}>
        <h1>
          Four people.
          <span> No account managers.</span>
        </h1>
        <p>
          Whoever answers your mail also does the work. Turn a badge over to see what to ask them.
        </p>
      </header>
      <Line />
    </main>
  );
}
