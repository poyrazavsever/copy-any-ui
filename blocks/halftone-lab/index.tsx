import { Azeret_Mono } from "next/font/google";
import s from "./halftone-lab.module.css";
import { Lab } from "./lab";

const mono = Azeret_Mono({ subsets: ["latin"], variable: "--font-halftone" });

export default function HalftoneLabPage() {
  return (
    <main className={`${s.root} ${mono.variable}`}>
      <Lab />
    </main>
  );
}
