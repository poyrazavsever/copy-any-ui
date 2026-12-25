import { Onest } from "next/font/google";
import s from "./dash-focus.module.css";
import { Desk } from "./desk";

const sans = Onest({ subsets: ["latin"], variable: "--font-focus" });

export default function DashFocusPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Desk />
    </main>
  );
}
