import { Onest } from "next/font/google";
import s from "./lost-plug.module.css";
import { Room } from "./room";

const sans = Onest({ subsets: ["latin"], variable: "--font-plug" });

export default function LostPlugPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Room />
    </main>
  );
}
