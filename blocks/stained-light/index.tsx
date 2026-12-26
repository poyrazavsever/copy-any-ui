import { Albert_Sans, Imbue } from "next/font/google";
import { Hall } from "./hall";
import s from "./stained-light.module.css";

const display = Imbue({ subsets: ["latin"], axes: ["opsz"], variable: "--font-hall-display" });
const body = Albert_Sans({ subsets: ["latin"], variable: "--font-hall-body" });

export default function StainedLightPage() {
  return (
    <main className={`${s.root} ${display.variable} ${body.variable}`}>
      <Hall />
    </main>
  );
}
