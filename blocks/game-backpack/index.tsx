import { Nanum_Pen_Script } from "next/font/google";
import s from "./game-backpack.module.css";
import { Notebook } from "./notebook";

const hand = Nanum_Pen_Script({ weight: "400", subsets: ["latin"], variable: "--font-backpack" });

export default function GameBackpackPage() {
  return (
    <main className={`${s.root} ${hand.variable}`}>
      <Notebook />
    </main>
  );
}
