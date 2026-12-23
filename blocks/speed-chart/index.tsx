import { Funnel_Display } from "next/font/google";
import { Board } from "./board";
import s from "./speed-chart.module.css";

const sans = Funnel_Display({ subsets: ["latin"], variable: "--font-speed-chart" });

export default function SpeedChartSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="speed-chart-title">
      <Board />
    </section>
  );
}
