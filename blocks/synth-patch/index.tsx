import { Barlow, Michroma } from "next/font/google";
import { Machine } from "./machine";
import s from "./synth-patch.module.css";

const badge = Michroma({ subsets: ["latin"], weight: "400", variable: "--font-patch-badge" });
const sans = Barlow({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-patch-sans",
});

export default function SynthPatchPage() {
  return (
    <main className={`${s.root} ${badge.variable} ${sans.variable}`}>
      <Machine />
    </main>
  );
}
