import { M_PLUS_Rounded_1c } from "next/font/google";
import { Game } from "./game";
import s from "./game-path.module.css";

const round = M_PLUS_Rounded_1c({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  variable: "--font-game-path",
});

export default function GamePathPage() {
  return (
    <div className={`${s.root} ${round.variable}`}>
      <Game />
    </div>
  );
}
