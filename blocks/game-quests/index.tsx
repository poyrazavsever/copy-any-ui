import { EB_Garamond, IM_Fell_English } from "next/font/google";
import s from "./game-quests.module.css";
import { Log } from "./log";

const display = IM_Fell_English({ weight: "400", subsets: ["latin"], variable: "--font-quests" });
const body = EB_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-quests-text",
});

export default function GameQuestsPage() {
  return (
    <main className={`${s.root} ${display.variable} ${body.variable}`}>
      <Log />
    </main>
  );
}
