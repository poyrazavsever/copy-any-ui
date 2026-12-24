import { Big_Shoulders, JetBrains_Mono } from "next/font/google";
import { Almanac } from "./almanac";
import s from "./dash-moon.module.css";

const heavy = Big_Shoulders({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-moon-display",
});
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-moon-body" });

export default function DashMoonPage() {
  return (
    <div className={`${s.root} ${heavy.variable} ${mono.variable}`}>
      <Almanac />
    </div>
  );
}
