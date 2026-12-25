import { Onest } from "next/font/google";
import s from "./bento-robot.module.css";
import { Grid } from "./grid";

const sans = Onest({ subsets: ["latin"], variable: "--font-nub" });

export default function BentoRobotPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Grid />
    </main>
  );
}
