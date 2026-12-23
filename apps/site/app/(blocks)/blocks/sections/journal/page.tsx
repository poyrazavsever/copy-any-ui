import { Anton, DM_Sans } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./journal.module.css";
import { JournalGrid } from "./journal-grid";

export const metadata = blockMetadata("sections", "journal");

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-journal-display" });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-journal-body" });

export default function JournalSection() {
  return (
    <section
      className={`${s.root} ${display.variable} ${body.variable}`}
      aria-labelledby="journal-title"
    >
      <div className={s.frame}>
        <div className={s.masthead}>
          <h2 id="journal-title">Journal</h2>
        </div>
        <JournalGrid />
      </div>
    </section>
  );
}
