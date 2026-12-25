import { Wix_Madefor_Display } from "next/font/google";
import s from "./player-stack.module.css";
import { Stack } from "./stack";

const sans = Wix_Madefor_Display({ subsets: ["latin"], variable: "--font-stack" });

export default function PlayerStackPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Stack />
    </main>
  );
}
