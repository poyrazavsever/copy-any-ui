import { Funnel_Display } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Board } from "./board";
import s from "./speed-chart.module.css";

export const metadata = blockMetadata("sections", "speed-chart");

const sans = Funnel_Display({ subsets: ["latin"], variable: "--font-speed-chart" });

export default function SpeedChartSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="speed-chart-title">
      <Board />
    </section>
  );
}
