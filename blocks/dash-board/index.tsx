import { Figtree } from "next/font/google";
import { Board } from "./board";
import s from "./dash-board.module.css";

const sans = Figtree({ subsets: ["latin"], variable: "--font-board" });

export default function DashBoardPage() {
  return (
    <div className={`${s.root} ${sans.variable}`}>
      <Board />
    </div>
  );
}
