import { Funnel_Display } from "next/font/google";
import s from "./upload-fills.module.css";
import { Waits } from "./waits";

const display = Funnel_Display({ subsets: ["latin"], variable: "--font-waits" });

export default function UploadFillsPage() {
  return (
    <main className={`${s.root} ${display.variable}`}>
      <Waits />
    </main>
  );
}
