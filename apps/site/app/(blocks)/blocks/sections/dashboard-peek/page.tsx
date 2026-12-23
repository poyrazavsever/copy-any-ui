import { Urbanist } from "next/font/google";
import { Board } from "./board";
import s from "./dashboard-peek.module.css";

export const metadata = { title: "Dashboard peek · Section blocks · drapeui" };

const sans = Urbanist({ subsets: ["latin"], variable: "--font-peek" });

export default function DashboardPeekSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="peek-title">
      <header className={s.head}>
        <h2 id="peek-title" className={s.title}>
          The river, read every ten minutes
        </h2>
        <p className={s.lead}>Five stations, from Alder Weir down to the marsh.</p>
      </header>
      <Board />
    </section>
  );
}
