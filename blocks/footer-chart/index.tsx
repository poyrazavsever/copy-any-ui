import { Hanken_Grotesk, Spectral } from "next/font/google";
import { ChartFooter } from "./chart-footer";
import s from "./footer-chart.module.css";

const display = Spectral({
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["italic"],
  variable: "--font-chart-display",
});
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-chart-body" });

export default function FooterChartPage() {
  return (
    <div className={`${s.root} ${display.variable} ${body.variable}`}>
      <ChartFooter />
    </div>
  );
}
