import { M_PLUS_Rounded_1c } from "next/font/google";
import s from "./game-streak.module.css";
import { Streak } from "./streak";

const round = M_PLUS_Rounded_1c({
  subsets: ["latin"],
  weight: ["500", "800"],
  variable: "--font-streak",
  // The family is cut into some hundred files for Japanese; let the browser fetch only the Latin one.
  preload: false,
});

export default function GameStreakPage() {
  return (
    <main className={`${s.root} ${round.variable}`}>
      <Streak />
    </main>
  );
}
