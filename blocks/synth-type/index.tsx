import { Host_Grotesk } from "next/font/google";
import { Sheet } from "./sheet";
import s from "./synth-type.module.css";

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-modem" });

export default function SynthTypePage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Sheet />
    </main>
  );
}
