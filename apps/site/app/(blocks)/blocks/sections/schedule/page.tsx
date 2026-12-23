import { Familjen_Grotesk, League_Gothic } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Program } from "./program";
import s from "./schedule.module.css";

export const metadata = blockMetadata("sections", "schedule");

const display = League_Gothic({ subsets: ["latin"], variable: "--font-sch-display" });
const body = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-sch-body" });

export default function ScheduleSection() {
  return (
    <section
      className={`${display.variable} ${body.variable} ${s.section}`}
      aria-labelledby="schedule-title"
    >
      <div className={s.frame}>
        <div className={s.head}>
          <h2 id="schedule-title">Schedule</h2>
          <p>Oct 9–11, Malmö</p>
        </div>
        <Program />
      </div>
    </section>
  );
}
