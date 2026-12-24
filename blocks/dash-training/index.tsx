import { Instrument_Sans } from "next/font/google";
import s from "./dash-training.module.css";
import { Training } from "./training";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-training" });

export default function DashTrainingPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Training />
    </main>
  );
}
