import { Cabin } from "next/font/google";
import s from "./game-match.module.css";
import { Pairs } from "./pairs";

const cabin = Cabin({ subsets: ["latin"], variable: "--font-match" });

export default function GameMatchPage() {
  return (
    <main className={`${s.root} ${cabin.variable}`}>
      <Pairs />
    </main>
  );
}
