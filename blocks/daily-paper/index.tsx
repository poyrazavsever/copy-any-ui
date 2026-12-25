import { Gloock, Newsreader } from "next/font/google";
import s from "./daily-paper.module.css";
import { Paper } from "./paper";

// A heavy high-contrast face for the masthead and the loud headlines, a real newspaper serif for the rest.
const display = Gloock({ subsets: ["latin"], weight: "400", variable: "--font-paper-display" });
const body = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-paper-body",
});

export default function DailyPaperPage() {
  return (
    <main className={`${s.root} ${display.variable} ${body.variable}`}>
      <Paper />
    </main>
  );
}
